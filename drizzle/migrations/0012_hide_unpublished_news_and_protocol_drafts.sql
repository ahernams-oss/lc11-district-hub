DROP POLICY IF EXISTS "public read news" ON public.news;
CREATE POLICY "public read published news" ON public.news FOR SELECT TO anon, authenticated
  USING (published = true);
CREATE POLICY "editors read all news" ON public.news FOR SELECT TO authenticated
  USING (public.can_publish_content(auth.uid()));

DROP POLICY IF EXISTS "public read content" ON public.site_content;
CREATE POLICY "public read published content" ON public.site_content FOR SELECT TO anon, authenticated
  USING (key NOT LIKE 'protocolo\_topic\_%' OR coalesce(data->>'published', 'false') = 'true');
CREATE POLICY "editors read all content" ON public.site_content FOR SELECT TO authenticated
  USING (public.can_publish_content(auth.uid()));