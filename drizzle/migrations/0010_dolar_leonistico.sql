CREATE TABLE public.dolar_leonistico (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  periodo text NOT NULL,
  taxa numeric(14,6) NOT NULL,
  pdf_url text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.dolar_leonistico_checagem (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  checked_at timestamptz NOT NULL DEFAULT now(),
  last_error text
);
GRANT SELECT ON public.dolar_leonistico TO anon, authenticated;
GRANT ALL ON public.dolar_leonistico TO service_role;
GRANT ALL ON public.dolar_leonistico_checagem TO service_role;
ALTER TABLE public.dolar_leonistico ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dolar_leonistico_checagem ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Dólar leonístico é público" ON public.dolar_leonistico FOR SELECT TO anon, authenticated USING (true);