CREATE TYPE public.app_role AS ENUM ('admin','advisor');
CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, display_name text NOT NULL DEFAULT '', avatar_url text, preferences jsonb NOT NULL DEFAULT '{}');
GRANT SELECT, UPDATE ON public.profiles TO authenticated; GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_profile_read ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY own_profile_update ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, UNIQUE(user_id,role));
GRANT SELECT ON public.user_roles TO authenticated; GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_roles ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
REVOKE ALL ON FUNCTION public.has_role(uuid,public.app_role) FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) TO authenticated;
CREATE FUNCTION public.create_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN INSERT INTO public.profiles(id,display_name) VALUES (new.id,coalesce(new.raw_user_meta_data->>'display_name','')); RETURN new; END $$;
CREATE TRIGGER on_cdc_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_profile();
CREATE TABLE public.products (id text PRIMARY KEY, name text NOT NULL, cat text NOT NULL, brand text NOT NULL, cars text[] NOT NULL DEFAULT '{}', price numeric NOT NULL CHECK(price >= 0), stock integer NOT NULL DEFAULT 0 CHECK(stock >= 0), rating numeric NOT NULL DEFAULT 0 CHECK(rating >= 0 AND rating <= 5));
GRANT SELECT ON public.products TO anon,authenticated; GRANT INSERT,UPDATE,DELETE ON public.products TO authenticated; GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_catalog ON public.products FOR SELECT TO anon,authenticated USING (true);
CREATE POLICY admin_catalog_insert ON public.products FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY admin_catalog_update ON public.products FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY admin_catalog_delete ON public.products FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
INSERT INTO public.products(id,name,cat,brand,cars,price,stock,rating) VALUES
('PF-2231','Pastillas de freno delanteras','Frenos','Bosch',ARRAY['Chevrolet Spark','Chevrolet Aveo'],145000,12,4.8),
('DF-332','Disco de freno ventilado','Frenos','Brembo',ARRAY['Renault Logan','Renault Sandero'],210000,5,4.7),
('LQ-04','Líquido de frenos DOT4','Frenos','Motul',ARRAY['Universal'],32000,60,4.6),
('CR-77','Kit correa de distribución','Motor','Gates',ARRAY['Mazda 2','Mazda 3'],189000,7,4.9),
('BJ-12','Bujías iridium x4','Motor','NGK',ARRAY['Universal'],98000,25,4.8),
('BA-90','Bomba de agua','Motor','Aisin',ARRAY['Toyota Corolla','Toyota Yaris'],265000,2,4.5),
('AM-509','Amortiguador trasero','Suspensión','Monroe',ARRAY['Mazda 2'],320000,3,4.6),
('TR-21','Terminal de dirección','Suspensión','TRW',ARRAY['Chevrolet Spark','Kia Picanto'],76000,14,4.4),
('BT-60A','Batería 60Ah','Eléctrico','MAC',ARRAY['Universal'],410000,0,4.7),
('AL-55','Alternador remanufacturado','Eléctrico','Valeo',ARRAY['Renault Logan'],590000,1,4.3),
('FA-118','Filtro de aceite','Filtros','Mann',ARRAY['Renault Logan','Nissan March'],28000,40,4.8),
('FI-220','Filtro de aire motor','Filtros','Mann',ARRAY['Kia Picanto','Hyundai i10'],42000,33,4.7),
('AC-5W30','Aceite sintético 5W-30 (4L)','Lubricantes','Mobil',ARRAY['Universal'],168000,50,4.9),
('LD-H4','Bombillos LED H4 par','Iluminación','Philips',ARRAY['Universal'],135000,18,4.5);