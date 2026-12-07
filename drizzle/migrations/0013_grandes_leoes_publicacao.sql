ALTER TABLE public.leaders ADD COLUMN published boolean NOT NULL DEFAULT true;
COMMENT ON COLUMN public.leaders.published IS 'Publication checkbox for Grandes Leoes; existing records remain published.';
CREATE OR REPLACE VIEW public.leaders_public WITH (security_invoker = false) AS
SELECT id, category, name, role, bio, message, photo_url, pin_url, year_label, motto, leonic_year, order_index, gallery_urls, created_at, updated_at, public_email AS email, public_phone AS phone, club_name
FROM public.leaders
WHERE category <> 'grande_leao' OR published = true;
GRANT SELECT ON public.leaders_public TO anon, authenticated, service_role;