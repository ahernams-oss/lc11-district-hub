import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

import { BUILTIN_PARENTS, PAGE_MENUS, type PageMenu } from './site-page-menu-catalog';
export { PAGE_MENUS, BUILTIN_PARENTS, type PageMenu } from './site-page-menu-catalog';
export interface SitePage {
  id: string; title: string; slug: string; menu_key: PageMenu; menu_label: string;
  description: string; body: string; image_url: string; pdf_path?: string | null; sort_order: number; published: boolean; parent_key?: string | null;
}
export function pageSlug(title: string) {
  return title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
export function pagesForMenu(pages: SitePage[], menu: PageMenu, parentKey: string | null = null) {
  return pages.filter((page) => page.published && page.menu_key === menu && (page.parent_key ?? null) === parentKey)
    .sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title));
}

export function samePageGroup(a: Pick<SitePage, 'menu_key' | 'parent_key'>, b: Pick<SitePage, 'menu_key' | 'parent_key'>) {
  return a.menu_key === b.menu_key && (a.parent_key ?? null) === (b.parent_key ?? null);
}
export function descendantIds(pages: SitePage[], id: string): Set<string> {
  const result = new Set<string>([id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const page of pages) if (page.parent_key?.startsWith('page:') && result.has(page.parent_key.slice(5)) && !result.has(page.id)) {
      result.add(page.id); changed = true;
    }
  }
  return result;
}
export function parentOptions(pages: SitePage[], menu: PageMenu, id?: string) {
  const excluded = id ? descendantIds(pages, id) : new Set<string>();
  return [
    ...BUILTIN_PARENTS.filter((item) => item.menu === menu).map((item) => ({ key: item.key, label: item.label })),
    ...pages.filter((item) => item.menu_key === menu && !excluded.has(item.id)).map((item) => ({ key: `page:${item.id}`, label: `${pageMenuPath(pages, item)} › ${item.menu_label || item.title}` + (item.published ? '' : ' (rascunho)') })),
  ];
}
export function pageMenuPath(pages: SitePage[], page: Pick<SitePage, 'menu_key' | 'parent_key'>): string {
  const parts: string[] = [];
  const visited = new Set<string>();
  let parent = page.parent_key;
  while (parent && !visited.has(parent)) {
    visited.add(parent);
    if (!parent.startsWith('page:')) { parts.unshift(BUILTIN_PARENTS.find((item) => item.key === parent)?.label ?? parent); break; }
    const item = pages.find((candidate) => `page:${candidate.id}` === parent);
    if (!item) break;
    parts.unshift(item.menu_label || item.title); parent = item.parent_key;
  }
  return [PAGE_MENUS[page.menu_key], ...parts].join(' › ');
}
export function filterSitePages(pages: SitePage[], menu: string, parent: string, status: string, search: string) {
  const term = search.trim().toLocaleLowerCase('pt-BR');
  return pages.filter((page) => (!menu || page.menu_key === menu)
    && (!parent || (parent === '__root' ? !page.parent_key : page.parent_key === parent))
    && (!status || page.published === (status === 'published'))
    && (!term || `${page.title} ${page.menu_label} ${page.slug} ${pageMenuPath(pages, page)}`.toLocaleLowerCase('pt-BR').includes(term)));
}

/** Place a subpage at a one-based position and renumber only its menu siblings. */
export function placePageAtPosition(pages: SitePage[], page: SitePage, position: number): SitePage[] {
  const siblings = pages
    .filter((item) => samePageGroup(item, page) && item.id !== page.id)
    .sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title));
  const requested = Number.isFinite(position) ? Math.trunc(position) : siblings.length + 1;
  const index = Math.min(Math.max(requested - 1, 0), siblings.length);
  siblings.splice(index, 0, page);
  return siblings.map((item, sort_order) => ({ ...item, sort_order }));
}

export function usePublishedPages() {
  return useQuery({ queryKey: ["site-pages", "published"], queryFn: async () => {
    const { data, error } = await supabase.from("site_pages").select("*").eq("published", true).order("sort_order");
    if (error) throw error;
    return (data ?? []) as SitePage[];
  }, staleTime: 30_000 });
}