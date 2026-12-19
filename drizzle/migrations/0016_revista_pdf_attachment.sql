ALTER TABLE public.site_pages ADD COLUMN pdf_path text;
ALTER TABLE public.site_pages ADD CONSTRAINT site_pages_pdf_path_valid CHECK (pdf_path IS NULL OR (length(pdf_path) <= 500 AND pdf_path ~ '^revistas/[a-zA-Z0-9_-]+\.pdf$'));
