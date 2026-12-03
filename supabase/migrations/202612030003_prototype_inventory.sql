CREATE TABLE public.cdc_inventory_events (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 product_id text NOT NULL REFERENCES public.products(id),
 quote_id uuid REFERENCES public.cdc_quote_workflows(id),
 actor_id uuid REFERENCES auth.users(id),
 previous_stock integer NOT NULL,
 new_stock integer NOT NULL CHECK(new_stock>=0),
 reason text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cdc_inventory_events_product_idx ON public.cdc_inventory_events(product_id,created_at DESC);
ALTER TABLE public.cdc_inventory_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cdc_inventory_events FROM PUBLIC,anon,authenticated;
REVOKE ALL ON SEQUENCE public.cdc_inventory_events_id_seq FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.cdc_inventory_events TO authenticated;
CREATE POLICY inventory_events_admin_read ON public.cdc_inventory_events FOR SELECT TO authenticated USING ((SELECT public.has_role(auth.uid(),'admin')));
INSERT INTO public.cdc_inventory_events(product_id,previous_stock,new_stock,reason)
 SELECT product_id,stock,stock,'Inicialización: existencias del catálogo ilustrativo; no corresponde a INV-01 verificado.' FROM public.cdc_prototype_inventory;

CREATE FUNCTION public.cdc_adjust_prototype_stock(product text,new_quantity integer,explanation text) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE before_quantity integer;
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Solo administración ajusta existencias'; END IF;
 IF new_quantity IS NULL OR new_quantity<0 OR new_quantity>1000000 OR length(trim(coalesce(explanation,''))) NOT BETWEEN 5 AND 500 THEN RAISE EXCEPTION 'Indica cantidad válida y motivo de al menos 5 caracteres'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.products WHERE id=product) THEN RAISE EXCEPTION 'Producto inválido'; END IF;
 INSERT INTO public.cdc_prototype_inventory(product_id,stock) VALUES(product,0) ON CONFLICT DO NOTHING;
 SELECT stock INTO before_quantity FROM public.cdc_prototype_inventory WHERE product_id=product FOR UPDATE;
 IF before_quantity=new_quantity THEN RETURN new_quantity; END IF;
 UPDATE public.cdc_prototype_inventory SET stock=new_quantity,updated_at=now() WHERE product_id=product;
 INSERT INTO public.cdc_inventory_events(product_id,actor_id,previous_stock,new_stock,reason)
 VALUES(product,auth.uid(),before_quantity,new_quantity,trim(explanation));
 RETURN new_quantity;
END $$;
REVOKE ALL ON FUNCTION public.cdc_adjust_prototype_stock(text,integer,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.cdc_adjust_prototype_stock(text,integer,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.cdc_quote_action(quote_id uuid, action text, payload jsonb DEFAULT '{}') RETURNS jsonb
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
   INSERT INTO public.cdc_inventory_events(product_id,quote_id,actor_id,previous_stock,new_stock,reason)
 SELECT product_id,q.id,uid,stock,stock-(line->>'quantity')::int,'Cierre ganado COT-'||q.number FROM public.cdc_prototype_inventory WHERE product_id=line->>'id';
   UPDATE public.cdc_prototype_inventory SET stock=stock-(line->>'quantity')::int,updated_at=now() WHERE product_id=line->>'id';
  END LOOP;
  UPDATE public.cdc_quote_workflows SET status='Ganada',closed_at=now(),closed_by=uid WHERE id=q.id;
 ELSE RAISE EXCEPTION 'Acción inválida'; END IF;
 INSERT INTO public.cdc_quote_events(quote_id,actor_id,action,detail) VALUES(q.id,uid,action,
  CASE WHEN action='Confirmar' THEN jsonb_build_object('items',snap,'response',payload->>'response') ELSE payload END);
 SELECT * INTO q FROM public.cdc_quote_workflows WHERE id=quote_id;
 RETURN public.cdc_quote_receipt(q);
END $$;
