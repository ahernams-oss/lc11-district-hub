ALTER TABLE public.news ADD COLUMN gallery_urls text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.news ADD CONSTRAINT news_gallery_max_ten CHECK (cardinality(gallery_urls) <= 10);