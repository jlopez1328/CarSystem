-- Existing CarSystem schema copied from Lovable Cloud; no user data or credentials.

CREATE TYPE public."app_role" AS ENUM ('admin','advisor');

CREATE TABLE public.cdc_customers (id uuid DEFAULT gen_random_uuid() NOT NULL, user_id uuid NOT NULL, advisor_id uuid, name text NOT NULL, email text NOT NULL, phone text DEFAULT ''::text NOT NULL, created_at timestamp with time zone DEFAULT now() NOT NULL);

CREATE TABLE public.cdc_orders (id uuid DEFAULT gen_random_uuid() NOT NULL, customer_id uuid NOT NULL, number bigint GENERATED ALWAYS AS IDENTITY NOT NULL, items jsonb NOT NULL, total numeric NOT NULL, delivery text NOT NULL, address text DEFAULT ''::text NOT NULL, payment text NOT NULL, status text DEFAULT 'Recibido'::text NOT NULL, is_test boolean DEFAULT true NOT NULL, invoice_number text, created_at timestamp with time zone DEFAULT now() NOT NULL, updated_at timestamp with time zone DEFAULT now() NOT NULL);

CREATE TABLE public.cdc_quotes (id uuid DEFAULT gen_random_uuid() NOT NULL, number bigint GENERATED ALWAYS AS IDENTITY NOT NULL, contact_name text NOT NULL, contact text NOT NULL, vehicle text NOT NULL, need text NOT NULL, items jsonb DEFAULT '[]'::jsonb NOT NULL, subtotal numeric DEFAULT 0 NOT NULL, total numeric DEFAULT 0 NOT NULL, summary text DEFAULT ''::text NOT NULL, status text DEFAULT 'Nueva'::text NOT NULL, created_at timestamp with time zone DEFAULT now() NOT NULL);

CREATE TABLE public.cdc_requests (id uuid DEFAULT gen_random_uuid() NOT NULL, customer_id uuid NOT NULL, kind text NOT NULL, provider text DEFAULT 'Carsystem'::text NOT NULL, amount numeric DEFAULT 0 NOT NULL, detail text DEFAULT ''::text NOT NULL, status text DEFAULT 'Pendiente'::text NOT NULL, is_test boolean DEFAULT true NOT NULL, created_at timestamp with time zone DEFAULT now() NOT NULL, updated_at timestamp with time zone DEFAULT now() NOT NULL);

CREATE TABLE public.products (id text NOT NULL, name text NOT NULL, cat text NOT NULL, brand text NOT NULL, cars text[] DEFAULT '{}'::text[] NOT NULL, price numeric NOT NULL, stock integer DEFAULT 0 NOT NULL, rating numeric DEFAULT 0 NOT NULL);

CREATE TABLE public.profiles (id uuid NOT NULL, display_name text DEFAULT ''::text NOT NULL, avatar_url text, preferences jsonb DEFAULT '{}'::jsonb NOT NULL);

CREATE TABLE public.user_roles (id uuid DEFAULT gen_random_uuid() NOT NULL, user_id uuid NOT NULL, role app_role NOT NULL);

ALTER TABLE public."profiles" ADD CONSTRAINT "profiles_pkey" PRIMARY KEY (id);

ALTER TABLE public."profiles" ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public."user_roles" ADD CONSTRAINT "user_roles_pkey" PRIMARY KEY (id);

ALTER TABLE public."user_roles" ADD CONSTRAINT "user_roles_user_id_role_key" UNIQUE (user_id, role);

ALTER TABLE public."user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public."products" ADD CONSTRAINT "products_price_check" CHECK ((price >= (0)::numeric));

ALTER TABLE public."products" ADD CONSTRAINT "products_stock_check" CHECK ((stock >= 0));

ALTER TABLE public."products" ADD CONSTRAINT "products_rating_check" CHECK (((rating >= (0)::numeric) AND (rating <= (5)::numeric)));

ALTER TABLE public."products" ADD CONSTRAINT "products_pkey" PRIMARY KEY (id);

ALTER TABLE public."cdc_customers" ADD CONSTRAINT "cdc_customers_pkey" PRIMARY KEY (id);

ALTER TABLE public."cdc_customers" ADD CONSTRAINT "cdc_customers_user_id_key" UNIQUE (user_id);

ALTER TABLE public."cdc_orders" ADD CONSTRAINT "cdc_orders_total_check" CHECK ((total > (0)::numeric));

ALTER TABLE public."cdc_orders" ADD CONSTRAINT "cdc_orders_status_check" CHECK ((status = ANY (ARRAY['Recibido'::text, 'En preparación'::text, 'Enviado'::text, 'Entregado'::text, 'Cancelado'::text])));

ALTER TABLE public."cdc_orders" ADD CONSTRAINT "cdc_orders_is_test_check" CHECK (is_test);

ALTER TABLE public."cdc_orders" ADD CONSTRAINT "cdc_orders_pkey" PRIMARY KEY (id);

ALTER TABLE public."cdc_orders" ADD CONSTRAINT "cdc_orders_number_key" UNIQUE (number);

ALTER TABLE public."cdc_orders" ADD CONSTRAINT "cdc_orders_customer_id_fkey" FOREIGN KEY (customer_id) REFERENCES cdc_customers(id);

ALTER TABLE public."cdc_requests" ADD CONSTRAINT "cdc_requests_kind_check" CHECK ((kind = ANY (ARRAY['Crédito B2C'::text, 'Crédito B2B'::text, 'Asesoría'::text])));

ALTER TABLE public."cdc_requests" ADD CONSTRAINT "cdc_requests_amount_check" CHECK ((amount >= (0)::numeric));

ALTER TABLE public."cdc_requests" ADD CONSTRAINT "cdc_requests_status_check" CHECK ((status = ANY (ARRAY['Pendiente'::text, 'En revisión'::text, 'Aprobada de prueba'::text, 'Rechazada'::text, 'Resuelta'::text])));

ALTER TABLE public."cdc_requests" ADD CONSTRAINT "cdc_requests_is_test_check" CHECK (is_test);

ALTER TABLE public."cdc_requests" ADD CONSTRAINT "cdc_requests_pkey" PRIMARY KEY (id);

ALTER TABLE public."cdc_requests" ADD CONSTRAINT "cdc_requests_customer_id_fkey" FOREIGN KEY (customer_id) REFERENCES cdc_customers(id);

ALTER TABLE public."cdc_quotes" ADD CONSTRAINT "cdc_quotes_pkey" PRIMARY KEY (id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $function$;


CREATE OR REPLACE FUNCTION public.cdc_set_user_role(_target uuid, _role text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Acceso denegado'; END IF;
 IF _role NOT IN ('cliente','advisor','admin') THEN RAISE EXCEPTION 'Rol inválido'; END IF;
 IF _target = auth.uid() AND _role <> 'admin' THEN RAISE EXCEPTION 'No puedes retirar tu propio acceso de administrador'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = _target) THEN RAISE EXCEPTION 'Usuario no registrado'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext('cdc_user_role_management'));
 DELETE FROM public.user_roles WHERE user_id = _target;
 IF _role <> 'cliente' THEN INSERT INTO public.user_roles(user_id,role) VALUES (_target,_role::public.app_role); END IF;
END;
$function$;


CREATE OR REPLACE FUNCTION public.create_profile()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ BEGIN INSERT INTO public.profiles(id,display_name) VALUES (new.id,coalesce(new.raw_user_meta_data->>'display_name','')); RETURN new; END $function$;


CREATE OR REPLACE FUNCTION public.cdc_protect_order()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$ BEGIN IF NEW.customer_id IS DISTINCT FROM OLD.customer_id OR NEW.items IS DISTINCT FROM OLD.items OR NEW.total IS DISTINCT FROM OLD.total OR NEW.payment IS DISTINCT FROM OLD.payment OR NEW.number IS DISTINCT FROM OLD.number OR NEW.is_test IS DISTINCT FROM OLD.is_test OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN RAISE EXCEPTION 'Los datos de compra no pueden modificarse'; END IF; NEW.updated_at=now(); RETURN NEW; END $function$;


CREATE OR REPLACE FUNCTION public.cdc_protect_request()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$ BEGIN IF NEW.customer_id IS DISTINCT FROM OLD.customer_id OR NEW.kind IS DISTINCT FROM OLD.kind OR NEW.amount IS DISTINCT FROM OLD.amount OR NEW.provider IS DISTINCT FROM OLD.provider OR NEW.is_test IS DISTINCT FROM OLD.is_test OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN RAISE EXCEPTION 'La solicitud no puede reasignarse'; END IF; NEW.updated_at=now(); RETURN NEW; END $function$;


CREATE OR REPLACE FUNCTION public.cdc_place_test_order(_items jsonb, _delivery text, _address text, _payment text, _key uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$ DECLARE cid uuid; uid uuid:=auth.uid(); line jsonb; p public.products%ROWTYPE; qty integer; snapshot jsonb:='[]'; total_value numeric:=0; BEGIN IF uid IS NULL THEN RAISE EXCEPTION 'Inicia sesión para comprar'; END IF; SELECT id INTO cid FROM public.cdc_customers WHERE user_id=uid; IF cid IS NULL THEN RAISE EXCEPTION 'Completa tus datos de cliente'; END IF; IF EXISTS(SELECT 1 FROM public.cdc_orders WHERE id=_key AND customer_id=cid) THEN RETURN _key; END IF; IF jsonb_typeof(_items) IS DISTINCT FROM 'array' OR jsonb_array_length(_items) NOT BETWEEN 1 AND 50 THEN RAISE EXCEPTION 'Carrito inválido'; END IF; IF _delivery NOT IN ('Recoger en tienda','Domicilio') OR _payment NOT IN ('Tarjeta / PSE de prueba','Contra entrega de prueba','Crédito B2C de prueba','Crédito B2B de prueba') THEN RAISE EXCEPTION 'Entrega o pago inválido'; END IF; IF _delivery='Domicilio' AND length(trim(_address))<5 THEN RAISE EXCEPTION 'Indica tu dirección'; END IF; IF (SELECT count(*) FROM jsonb_array_elements(_items))<>(SELECT count(DISTINCT value->>'id') FROM jsonb_array_elements(_items)) THEN RAISE EXCEPTION 'Productos duplicados'; END IF; FOR line IN SELECT value FROM jsonb_array_elements(_items) LOOP qty:=(line->>'quantity')::integer; IF qty NOT BETWEEN 1 AND 99 THEN RAISE EXCEPTION 'Cantidad inválida'; END IF; SELECT * INTO p FROM public.products WHERE id=line->>'id'; IF NOT FOUND OR p.stock<qty THEN RAISE EXCEPTION 'Producto sin existencias suficientes'; END IF; snapshot:=snapshot||jsonb_build_array(jsonb_build_object('id',p.id,'name',p.name,'price',p.price,'quantity',qty)); total_value:=total_value+p.price*qty; END LOOP; IF _delivery='Domicilio' THEN total_value:=total_value+12000; END IF; INSERT INTO public.cdc_orders(id,customer_id,items,total,delivery,address,payment,invoice_number) VALUES(_key,cid,snapshot,total_value,_delivery,left(_address,500),_payment,'PRUEBA-'||upper(left(_key::text,8))); RETURN _key; END $function$;


CREATE INDEX cdc_quotes_created_idx ON public.cdc_quotes USING btree (created_at DESC);

CREATE INDEX cdc_customers_advisor ON public.cdc_customers USING btree (advisor_id);

CREATE INDEX cdc_orders_customer ON public.cdc_orders USING btree (customer_id);

CREATE INDEX cdc_requests_customer ON public.cdc_requests USING btree (customer_id);

ALTER TABLE public."cdc_customers" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public."cdc_customers" FROM PUBLIC,anon,authenticated;

GRANT ALL ON public."cdc_customers" TO service_role;

ALTER TABLE public."cdc_orders" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public."cdc_orders" FROM PUBLIC,anon,authenticated;

GRANT ALL ON public."cdc_orders" TO service_role;

ALTER TABLE public."cdc_quotes" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public."cdc_quotes" FROM PUBLIC,anon,authenticated;

GRANT ALL ON public."cdc_quotes" TO service_role;

ALTER TABLE public."cdc_requests" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public."cdc_requests" FROM PUBLIC,anon,authenticated;

GRANT ALL ON public."cdc_requests" TO service_role;

ALTER TABLE public."products" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public."products" FROM PUBLIC,anon,authenticated;

GRANT ALL ON public."products" TO service_role;

ALTER TABLE public."profiles" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public."profiles" FROM PUBLIC,anon,authenticated;

GRANT ALL ON public."profiles" TO service_role;

ALTER TABLE public."user_roles" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public."user_roles" FROM PUBLIC,anon,authenticated;

GRANT ALL ON public."user_roles" TO service_role;

GRANT SELECT ON public."products" TO authenticated;

GRANT SELECT,UPDATE ON public."profiles" TO authenticated;

GRANT SELECT ON public."user_roles" TO authenticated;

GRANT SELECT,INSERT,UPDATE ON public."cdc_customers" TO authenticated;

GRANT SELECT,UPDATE ON public."cdc_orders" TO authenticated;

GRANT SELECT,INSERT,UPDATE ON public."cdc_requests" TO authenticated;

GRANT SELECT ON public."cdc_quotes" TO authenticated;

GRANT SELECT ON public.products TO anon;

GRANT USAGE,SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;

REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon,authenticated;

CREATE POLICY "own_profile_read" ON public."profiles" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((id = auth.uid()));

CREATE POLICY "own_profile_update" ON public."profiles" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((id = auth.uid())) WITH CHECK ((id = auth.uid()));

CREATE POLICY "own_roles" ON public."user_roles" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((user_id = auth.uid()));

CREATE POLICY "public_catalog" ON public."products" AS PERMISSIVE FOR SELECT TO "anon","authenticated" USING (true);

CREATE POLICY "admin_catalog_insert" ON public."products" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "admin_catalog_update" ON public."products" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "admin_catalog_delete" ON public."products" AS PERMISSIVE FOR DELETE TO "authenticated" USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "customers_read" ON public."cdc_customers" AS PERMISSIVE FOR SELECT TO "authenticated" USING (((user_id = auth.uid()) OR (advisor_id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role)));

CREATE POLICY "customers_create" ON public."cdc_customers" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (((user_id = auth.uid()) AND (advisor_id IS NULL)));

CREATE POLICY "customers_admin_update" ON public."cdc_customers" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "orders_read" ON public."cdc_orders" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM cdc_customers c
  WHERE ((c.id = cdc_orders.customer_id) AND ((c.user_id = auth.uid()) OR (c.advisor_id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))))));

CREATE POLICY "orders_team_update" ON public."cdc_orders" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((has_role(auth.uid(), 'admin'::app_role) OR (has_role(auth.uid(), 'advisor'::app_role) AND (EXISTS ( SELECT 1
   FROM cdc_customers c
  WHERE ((c.id = cdc_orders.customer_id) AND (c.advisor_id = auth.uid()))))))) WITH CHECK ((has_role(auth.uid(), 'admin'::app_role) OR (has_role(auth.uid(), 'advisor'::app_role) AND (EXISTS ( SELECT 1
   FROM cdc_customers c
  WHERE ((c.id = cdc_orders.customer_id) AND (c.advisor_id = auth.uid())))))));

CREATE POLICY "requests_read" ON public."cdc_requests" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM cdc_customers c
  WHERE ((c.id = cdc_requests.customer_id) AND ((c.user_id = auth.uid()) OR (c.advisor_id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role))))));

CREATE POLICY "requests_create" ON public."cdc_requests" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (((status = 'Pendiente'::text) AND (EXISTS ( SELECT 1
   FROM cdc_customers c
  WHERE ((c.id = cdc_requests.customer_id) AND (c.user_id = auth.uid()))))));

CREATE POLICY "requests_team_update" ON public."cdc_requests" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((has_role(auth.uid(), 'admin'::app_role) OR (has_role(auth.uid(), 'advisor'::app_role) AND (EXISTS ( SELECT 1
   FROM cdc_customers c
  WHERE ((c.id = cdc_requests.customer_id) AND (c.advisor_id = auth.uid()))))))) WITH CHECK ((has_role(auth.uid(), 'admin'::app_role) OR (has_role(auth.uid(), 'advisor'::app_role) AND (EXISTS ( SELECT 1
   FROM cdc_customers c
  WHERE ((c.id = cdc_requests.customer_id) AND (c.advisor_id = auth.uid())))))));

CREATE POLICY "admin_read_roles" ON public."user_roles" AS PERMISSIVE FOR SELECT TO "authenticated" USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "admin_read_profiles" ON public."profiles" AS PERMISSIVE FOR SELECT TO "authenticated" USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "quotes_team_read" ON public."cdc_quotes" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((( SELECT has_role(( SELECT auth.uid() AS uid), 'admin'::app_role) AS has_role) OR ( SELECT has_role(( SELECT auth.uid() AS uid), 'advisor'::app_role) AS has_role)));

CREATE TRIGGER on_cdc_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION create_profile();

CREATE TRIGGER cdc_order_immutable BEFORE UPDATE ON public.cdc_orders FOR EACH ROW EXECUTE FUNCTION cdc_protect_order();

CREATE TRIGGER cdc_request_immutable BEFORE UPDATE ON public.cdc_requests FOR EACH ROW EXECUTE FUNCTION cdc_protect_request();

REVOKE ALL ON FUNCTION public.cdc_set_user_role(uuid,text) FROM PUBLIC,anon,authenticated;

REVOKE ALL ON FUNCTION public.create_profile() FROM PUBLIC,anon,authenticated;

REVOKE ALL ON FUNCTION public.has_role(uuid,app_role) FROM PUBLIC,anon,authenticated;

REVOKE ALL ON FUNCTION public.cdc_protect_order() FROM PUBLIC,anon,authenticated;

REVOKE ALL ON FUNCTION public.cdc_protect_request() FROM PUBLIC,anon,authenticated;

REVOKE ALL ON FUNCTION public.cdc_place_test_order(jsonb,text,text,text,uuid) FROM PUBLIC,anon,authenticated;

GRANT EXECUTE ON FUNCTION public.cdc_set_user_role(uuid,text) TO authenticated;

GRANT EXECUTE ON FUNCTION public.cdc_set_user_role(uuid,text) TO service_role;

GRANT EXECUTE ON FUNCTION public.has_role(uuid,app_role) TO authenticated;

GRANT EXECUTE ON FUNCTION public.has_role(uuid,app_role) TO service_role;

GRANT EXECUTE ON FUNCTION public.cdc_place_test_order(jsonb,text,text,text,uuid) TO authenticated;

GRANT EXECUTE ON FUNCTION public.cdc_place_test_order(jsonb,text,text,text,uuid) TO service_role;