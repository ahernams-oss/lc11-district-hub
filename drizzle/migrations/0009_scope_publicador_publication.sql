CREATE OR REPLACE FUNCTION public.can_publish_content(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT public.can_edit_content(_user_id) OR EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = 'publicador'::public.app_role
  )
$$;
GRANT EXECUTE ON FUNCTION public.can_publish_content(uuid) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.can_publish_content(uuid) FROM PUBLIC, anon;

ALTER POLICY "Editors can manage documents" ON public.documents
USING (public.can_publish_content(auth.uid())) WITH CHECK (public.can_publish_content(auth.uid()));
ALTER POLICY "editors write events" ON public.events
USING (public.can_publish_content(auth.uid())) WITH CHECK (public.can_publish_content(auth.uid()));
ALTER POLICY "editors write news" ON public.news
USING (public.can_publish_content(auth.uid())) WITH CHECK (public.can_publish_content(auth.uid()));