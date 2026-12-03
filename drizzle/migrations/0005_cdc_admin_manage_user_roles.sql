CREATE OR REPLACE FUNCTION public.cdc_set_user_role(_target uuid, _role text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Acceso denegado'; END IF;
 IF _role NOT IN ('cliente','advisor','admin') THEN RAISE EXCEPTION 'Rol inválido'; END IF;
 IF _target = auth.uid() AND _role <> 'admin' THEN RAISE EXCEPTION 'No puedes retirar tu propio acceso de administrador'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = _target) THEN RAISE EXCEPTION 'Usuario no registrado'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext('cdc_user_role_management'));
 DELETE FROM public.user_roles WHERE user_id = _target;
 IF _role <> 'cliente' THEN INSERT INTO public.user_roles(user_id,role) VALUES (_target,_role::public.app_role); END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.cdc_set_user_role(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cdc_set_user_role(uuid,text) TO authenticated;
COMMENT ON FUNCTION public.cdc_set_user_role(uuid,text) IS 'Admin-only role assignment for registered users; prevents self-demotion. Client role has no privileged role row.';