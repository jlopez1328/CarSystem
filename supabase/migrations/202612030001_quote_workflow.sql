-- Local workflow migration: independent prototype inventory. No live stock changes.
BEGIN;
CREATE TABLE public.cdc_prototype_inventory (
  product_id text PRIMARY KEY REFERENCES public.products(id),
  stock integer NOT NULL CHECK (stock >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.cdc_prototype_inventory(product_id,stock) SELECT id,stock FROM public.products;

CREATE TABLE public.cdc_quote_workflows (
  id uuid PRIMARY KEY,
  number bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  owner_id uuid NOT NULL REFERENCES auth.users(id),
  advisor_id uuid REFERENCES auth.users(id),
  contact_name text NOT NULL CHECK(length(trim(contact_name)) BETWEEN 2 AND 120),
  contact text NOT NULL CHECK(length(trim(contact)) BETWEEN 5 AND 160),
  client_type text NOT NULL CHECK(client_type IN ('Particular','Taller')),
  channel text NOT NULL CHECK(channel IN ('Web','WhatsApp','Instagram','Teléfono','Mostrador')),
  vehicle_brand text NOT NULL CHECK(length(trim(vehicle_brand)) BETWEEN 2 AND 60),
  vehicle_line text NOT NULL CHECK(length(trim(vehicle_line)) BETWEEN 1 AND 80),
  vehicle_year integer NOT NULL CHECK(vehicle_year BETWEEN 1900 AND 2100),
  need text NOT NULL CHECK(length(trim(need)) BETWEEN 5 AND 1500),
  requested_items jsonb NOT NULL,
  items jsonb NOT NULL DEFAULT '[]', total numeric NOT NULL DEFAULT 0 CHECK(total >= 0),
  status text NOT NULL DEFAULT 'Pendiente' CHECK(status IN ('Pendiente','Respondida','Ganada','Perdida')),
  response text NOT NULL DEFAULT '', response_type text CHECK(response_type IN ('Automática','Asesor')),
  ai_draft text NOT NULL DEFAULT '', ai_urgency text NOT NULL DEFAULT 'Por revisar',
  ai_state text NOT NULL DEFAULT 'Pendiente' CHECK(ai_state IN ('Pendiente','Disponible','No disponible')),
  consent_at timestamptz NOT NULL DEFAULT now(), consent_version text NOT NULL,
  followup_consent boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(), first_response_at timestamptz, expires_at timestamptz,
  closed_at timestamptz, closed_by uuid REFERENCES auth.users(id),
  loss_reason text CHECK(loss_reason IN ('Precio','Sin existencias','Tiempo de entrega','Incompatibilidad','Otro')),
  loss_detail text NOT NULL DEFAULT '',
  CHECK ((status IN ('Ganada','Perdida')) = (closed_at IS NOT NULL)),
  CHECK (status <> 'Perdida' OR loss_reason IS NOT NULL)
);
CREATE INDEX cdc_quote_owner_idx ON public.cdc_quote_workflows(owner_id,created_at DESC);
CREATE INDEX cdc_quote_advisor_idx ON public.cdc_quote_workflows(advisor_id,status);
CREATE TABLE public.cdc_quote_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  quote_id uuid NOT NULL REFERENCES public.cdc_quote_workflows(id),
  actor_id uuid NOT NULL REFERENCES auth.users(id),
  action text NOT NULL, detail jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cdc_quote_event_idx ON public.cdc_quote_events(quote_id,id);
ALTER TABLE public.cdc_quote_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cdc_prototype_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cdc_quote_events ENABLE ROW LEVEL SECURITY;
-- Supabase installations can have broad default grants for new tables.
-- Remove them explicitly: RLS alone must never make writes possible here.
REVOKE ALL ON public.cdc_quote_workflows,public.cdc_quote_events,public.cdc_prototype_inventory FROM PUBLIC,anon,authenticated;
REVOKE ALL ON SEQUENCE public.cdc_quote_workflows_number_seq,public.cdc_quote_events_id_seq FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.cdc_quote_workflows,public.cdc_quote_events,public.cdc_prototype_inventory TO authenticated;
CREATE POLICY quote_staff_read ON public.cdc_quote_workflows FOR SELECT TO authenticated USING (
  public.has_role(auth.uid(),'admin') OR (advisor_id=auth.uid() AND public.has_role(auth.uid(),'advisor'))
);
CREATE POLICY prototype_read ON public.cdc_prototype_inventory FOR SELECT TO authenticated USING (true);
CREATE POLICY quote_events_staff_read ON public.cdc_quote_events FOR SELECT TO authenticated USING (
  EXISTS(SELECT 1 FROM public.cdc_quote_workflows q WHERE q.id=quote_id)
);

-- Private helper: all callers validate identity/ownership and EXECUTE is revoked.
CREATE FUNCTION public.cdc_quote_receipt(q public.cdc_quote_workflows) RETURNS jsonb
LANGUAGE sql STABLE SET search_path='' AS $$
 SELECT jsonb_build_object('id',q.id,'number',q.number,'status',q.status,'created_at',q.created_at,
 'first_response_at',q.first_response_at,'expires_at',q.expires_at,'items',q.items,'total',q.total,
 'response',q.response,'response_type',q.response_type,'loss_reason',q.loss_reason,'closed_at',q.closed_at)
$$;
REVOKE ALL ON FUNCTION public.cdc_quote_receipt(public.cdc_quote_workflows) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.cdc_quote_snapshot(lines jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE line jsonb; p record; qty integer; result jsonb:='[]';
BEGIN
 IF jsonb_typeof(lines) IS DISTINCT FROM 'array' OR jsonb_array_length(lines)>20 THEN RAISE EXCEPTION 'Referencias inválidas'; END IF;
 IF (SELECT count(*) FROM jsonb_array_elements(lines))<>(SELECT count(DISTINCT v->>'id') FROM jsonb_array_elements(lines) v) THEN RAISE EXCEPTION 'Referencias duplicadas'; END IF;
 -- Stable ordering prevents deadlocks when two wins involve several products.
 FOR line IN SELECT v FROM jsonb_array_elements(lines) v ORDER BY v->>'id' LOOP
  IF coalesce(line->>'quantity','') !~ '^[0-9]{1,2}$' THEN RAISE EXCEPTION 'Cantidad inválida'; END IF;
  qty:=(line->>'quantity')::integer;
  IF qty<1 OR qty>99 THEN RAISE EXCEPTION 'Cantidad inválida'; END IF;
  SELECT pr.id,pr.name,pr.price,i.stock INTO p FROM public.products pr
    JOIN public.cdc_prototype_inventory i ON i.product_id=pr.id WHERE pr.id=line->>'id' FOR UPDATE OF i;
  IF NOT FOUND THEN RAISE EXCEPTION 'Referencia no disponible en el prototipo'; END IF;
  result:=result||jsonb_build_array(jsonb_build_object('id',p.id,'name',p.name,'quantity',qty,'price',p.price,'lineTotal',p.price*qty,'stock',p.stock));
 END LOOP;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.cdc_quote_snapshot(jsonb) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.cdc_quote_submit(payload jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE q public.cdc_quote_workflows; snap jsonb; auto_response boolean; uid uuid:=auth.uid();
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Inicia sesión para solicitar una cotización'; END IF;
 IF payload->'consent' IS DISTINCT FROM 'true'::jsonb THEN RAISE EXCEPTION 'Debes autorizar el tratamiento de datos'; END IF;
 IF payload->>'consentVersion' IS DISTINCT FROM 'CDC-prototipo-2026-12-v1' THEN RAISE EXCEPTION 'Consentimiento desactualizado'; END IF;
 IF payload->'followupConsent' IS NULL OR jsonb_typeof(payload->'followupConsent')<>'boolean' THEN RAISE EXCEPTION 'Autorización de seguimiento inválida'; END IF;
 -- Serialize duplicate requests, without exposing another owner's receipt.
 PERFORM pg_advisory_xact_lock(hashtextextended(payload->>'key',0));
 SELECT * INTO q FROM public.cdc_quote_workflows WHERE id=(payload->>'key')::uuid;
 IF FOUND THEN
  IF q.owner_id<>uid THEN RAISE EXCEPTION 'Solicitud no disponible'; END IF;
  RETURN public.cdc_quote_receipt(q);
 END IF;
 snap:=public.cdc_quote_snapshot(payload->'items');
 auto_response:=jsonb_array_length(snap)>0 AND NOT EXISTS(SELECT 1 FROM jsonb_array_elements(snap) l WHERE (l->>'stock')::int<(l->>'quantity')::int);
 INSERT INTO public.cdc_quote_workflows(id,owner_id,contact_name,contact,client_type,channel,vehicle_brand,vehicle_line,vehicle_year,need,requested_items,consent_version,followup_consent,
  status,items,total,response,response_type,first_response_at,expires_at)
 VALUES((payload->>'key')::uuid,uid,trim(payload->>'contactName'),trim(payload->>'contact'),payload->>'clientType',payload->>'channel',trim(payload->>'vehicleBrand'),trim(payload->>'vehicleLine'),(payload->>'vehicleYear')::int,trim(payload->>'need'),payload->'items',payload->>'consentVersion',(payload->>'followupConsent')::boolean,
  CASE WHEN auto_response THEN 'Respondida' ELSE 'Pendiente' END,
  CASE WHEN auto_response THEN snap ELSE '[]'::jsonb END,
  CASE WHEN auto_response THEN (SELECT sum((l->>'lineTotal')::numeric) FROM jsonb_array_elements(snap) l) ELSE 0 END,
  CASE WHEN auto_response THEN 'Precio automático de las referencias seleccionadas. Confirma compatibilidad con el asesor antes del cierre. No reserva existencias.' ELSE 'Solicitud guardada. Un asesor revisará la referencia y disponibilidad del prototipo.' END,
  CASE WHEN auto_response THEN 'Automática' END,CASE WHEN auto_response THEN now() END,CASE WHEN auto_response THEN now()+interval '7 days' END)
 RETURNING * INTO q;
 INSERT INTO public.cdc_quote_events(quote_id,actor_id,action,detail) VALUES(q.id,uid,'Solicitud registrada',jsonb_build_object('status',q.status,'consent_version',q.consent_version,'followup_consent',q.followup_consent,'items',q.items,'total',q.total,'expires_at',q.expires_at));
 RETURN public.cdc_quote_receipt(q);
END $$;

CREATE FUNCTION public.cdc_quote_mine() RETURNS SETOF jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT public.cdc_quote_receipt(q) FROM public.cdc_quote_workflows q WHERE q.owner_id=auth.uid() ORDER BY q.created_at DESC LIMIT 100
$$;

CREATE FUNCTION public.cdc_quote_action(quote_id uuid, action text, payload jsonb DEFAULT '{}') RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE q public.cdc_quote_workflows; uid uuid:=auth.uid(); is_admin boolean; snap jsonb; line jsonb; target uuid;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Acceso denegado'; END IF;
 is_admin:=public.has_role(uid,'admin');
 SELECT * INTO q FROM public.cdc_quote_workflows WHERE id=quote_id FOR UPDATE;
 IF NOT FOUND OR NOT coalesce(is_admin OR (q.advisor_id=uid AND public.has_role(uid,'advisor')),false) THEN RAISE EXCEPTION 'Acceso denegado'; END IF;
 IF q.status IN ('Ganada','Perdida') THEN
  IF action=q.status THEN RETURN public.cdc_quote_receipt(q); END IF;
  RAISE EXCEPTION 'La cotización está cerrada';
 END IF;
 IF action='Asignar' THEN
  IF NOT is_admin THEN RAISE EXCEPTION 'Solo administración asigna asesores'; END IF;
  target:=nullif(payload->>'advisorId','')::uuid;
  IF target IS NOT NULL AND NOT public.has_role(target,'advisor') THEN RAISE EXCEPTION 'Asesor inválido'; END IF;
  UPDATE public.cdc_quote_workflows SET advisor_id=target WHERE id=q.id;
 ELSIF action='Confirmar' THEN
  IF length(trim(coalesce(payload->>'response','')))<5 OR length(payload->>'response')>2000 THEN RAISE EXCEPTION 'Escribe una respuesta'; END IF;
  snap:=public.cdc_quote_snapshot(payload->'items');
  IF jsonb_array_length(snap)=0 OR EXISTS(SELECT 1 FROM jsonb_array_elements(snap) l WHERE (l->>'stock')::int<(l->>'quantity')::int) THEN RAISE EXCEPTION 'Sin existencias de prueba suficientes'; END IF;
  UPDATE public.cdc_quote_workflows SET items=snap,total=(SELECT sum((l->>'lineTotal')::numeric) FROM jsonb_array_elements(snap) l),
   response=trim(payload->>'response'),response_type='Asesor',status='Respondida',first_response_at=coalesce(first_response_at,now()),expires_at=now()+interval '7 days' WHERE id=q.id;
 ELSIF action='Borrador IA' THEN
  IF q.status<>'Pendiente' THEN RAISE EXCEPTION 'Solo se redactan solicitudes pendientes'; END IF;
  IF payload->>'state' NOT IN ('Disponible','No disponible') OR payload->>'urgency' NOT IN ('Alta','Media','Baja','Por revisar') THEN RAISE EXCEPTION 'Borrador inválido'; END IF;
  UPDATE public.cdc_quote_workflows SET ai_draft=left(coalesce(payload->>'draft',''),2000),ai_state=payload->>'state',ai_urgency=payload->>'urgency' WHERE id=q.id;
 ELSIF action='Perdida' THEN
  IF payload->>'reason' IS NULL OR payload->>'reason' NOT IN ('Precio','Sin existencias','Tiempo de entrega','Incompatibilidad','Otro') THEN RAISE EXCEPTION 'Indica el motivo de pérdida'; END IF;
  IF payload->>'reason'='Otro' AND length(trim(coalesce(payload->>'detail','')))<5 THEN RAISE EXCEPTION 'Explica el motivo de pérdida'; END IF;
  UPDATE public.cdc_quote_workflows SET status='Perdida',loss_reason=payload->>'reason',loss_detail=left(coalesce(payload->>'detail',''),1000),closed_at=now(),closed_by=uid WHERE id=q.id;
 ELSIF action='Ganada' THEN
  IF q.status<>'Respondida' OR q.expires_at IS NULL OR q.expires_at<=now() THEN RAISE EXCEPTION 'Confirma una cotización vigente antes de cerrar'; END IF;
  -- Recheck and lock inventory; preserve the already confirmed price snapshot.
  snap:=public.cdc_quote_snapshot(q.items);
  IF jsonb_array_length(snap)=0 OR EXISTS(SELECT 1 FROM jsonb_array_elements(snap) l WHERE (l->>'stock')::int<(l->>'quantity')::int) THEN RAISE EXCEPTION 'Sin existencias de prueba suficientes'; END IF;
  FOR line IN SELECT v FROM jsonb_array_elements(q.items) v ORDER BY v->>'id' LOOP
   UPDATE public.cdc_prototype_inventory SET stock=stock-(line->>'quantity')::int,updated_at=now() WHERE product_id=line->>'id';
  END LOOP;
  UPDATE public.cdc_quote_workflows SET status='Ganada',closed_at=now(),closed_by=uid WHERE id=q.id;
 ELSE RAISE EXCEPTION 'Acción inválida'; END IF;
 INSERT INTO public.cdc_quote_events(quote_id,actor_id,action,detail) VALUES(q.id,uid,action,
  CASE WHEN action='Confirmar' THEN jsonb_build_object('items',snap,'response',payload->>'response') ELSE payload END);
 SELECT * INTO q FROM public.cdc_quote_workflows WHERE id=quote_id;
 RETURN public.cdc_quote_receipt(q);
END $$;

CREATE FUNCTION public.cdc_quote_advisors() RETURNS TABLE(user_id uuid,display_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT r.user_id,p.display_name FROM public.user_roles r LEFT JOIN public.profiles p ON p.id=r.user_id
 WHERE r.role='advisor' AND public.has_role(auth.uid(),'admin')
$$;
REVOKE ALL ON FUNCTION public.cdc_quote_submit(jsonb),public.cdc_quote_mine(),public.cdc_quote_action(uuid,text,jsonb),public.cdc_quote_advisors() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.cdc_quote_submit(jsonb),public.cdc_quote_mine(),public.cdc_quote_action(uuid,text,jsonb),public.cdc_quote_advisors() TO authenticated;
COMMIT;
