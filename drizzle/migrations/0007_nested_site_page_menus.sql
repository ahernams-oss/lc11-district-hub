ALTER TABLE public.site_pages ADD COLUMN parent_key text;
ALTER TABLE public.site_pages DROP CONSTRAINT site_pages_menu_key_check;
ALTER TABLE public.site_pages ADD CONSTRAINT site_pages_menu_key_check CHECK (menu_key IN ('inicio','lideres','clubes','documentos','projetos','noticias','eventos','conexao','dados','lcif','idll','protocolo'));
CREATE INDEX site_pages_parent_group_idx ON public.site_pages(menu_key,parent_key,sort_order);
CREATE OR REPLACE FUNCTION public.validate_site_page_hierarchy() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE parent_id uuid; parent_menu text; has_cycle boolean;
BEGIN
  PERFORM pg_advisory_xact_lock(748139201);
  IF TG_OP = 'DELETE' THEN
    IF EXISTS (SELECT 1 FROM public.site_pages WHERE parent_key = 'page:' || OLD.id::text) THEN
      RAISE EXCEPTION 'Mova ou exclua os submenus internos antes de excluir esta página.';
    END IF;
    RETURN OLD;
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.menu_key <> OLD.menu_key AND EXISTS (SELECT 1 FROM public.site_pages WHERE parent_key = 'page:' || OLD.id::text) THEN
    RAISE EXCEPTION 'Mova os submenus internos antes de alterar o menu principal desta página.';
  END IF;
  IF NEW.parent_key LIKE 'page:%' THEN
    BEGIN parent_id := substring(NEW.parent_key FROM 6)::uuid;
    EXCEPTION WHEN invalid_text_representation THEN RAISE EXCEPTION 'Submenu superior inválido.'; END;
    SELECT menu_key INTO parent_menu FROM public.site_pages WHERE id = parent_id;
    IF parent_menu IS NULL OR parent_menu <> NEW.menu_key THEN RAISE EXCEPTION 'Selecione um submenu do mesmo menu principal.'; END IF;
    WITH RECURSIVE ancestors AS (
      SELECT id,parent_key FROM public.site_pages WHERE id = parent_id
      UNION
      SELECT p.id,p.parent_key FROM public.site_pages p JOIN ancestors a ON a.parent_key = 'page:' || p.id::text
    ) SELECT EXISTS(SELECT 1 FROM ancestors WHERE id = NEW.id) INTO has_cycle;
    IF has_cycle THEN RAISE EXCEPTION 'Uma página não pode ficar dentro de si mesma ou de seus submenus.'; END IF;
  ELSIF NEW.parent_key IS NOT NULL AND NEW.parent_key NOT LIKE '/%' THEN
    RAISE EXCEPTION 'Submenu superior inválido.';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER site_pages_validate_hierarchy BEFORE INSERT OR UPDATE OR DELETE ON public.site_pages FOR EACH ROW EXECUTE FUNCTION public.validate_site_page_hierarchy();