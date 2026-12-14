import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { TREASURY_DOCUMENTS } from "./treasury-documents";

export type DocumentItem = {
  id: string;
  category: string;
  title: string;
  description: string | null;
  document_date: string | null;
  file_url: string | null;
  external_url: string | null;
  sort_order: number;
  is_restricted?: boolean;
  required_role?: "membro" | "diretoria" | "admin";
  created_at: string;
  updated_at: string;
};

export const REQUIRED_ROLE_LABELS: Record<string, string> = {
  membro: "Membros Leão (Logados)",
  diretoria: "Diretoria & Painel",
  admin: "Administradores",
};

export const RGD_YEARS = ["2026-2027", "2027-2028", "2028-2029"] as const;
export const RGD_ITEMS = [
  { suffix: "1-rgd", label: "1ª RGD" },
  { suffix: "2-rgd", label: "2ª RGD" },
  { suffix: "3-rgd", label: "3ª RGD" },
  { suffix: "4-rgd", label: "4ª RGD" },
  { suffix: "convencao", label: "Convenção" },
] as const;

const RGD_CATEGORIES = RGD_YEARS.flatMap((y) =>
  RGD_ITEMS.map((it) => ({
    slug: `rgds-convencao-al-${y}-${it.suffix}`,
    label: `RGDs e Convenção — AL ${y} — ${it.label}`,
  })),
);

export const DOCUMENT_CATEGORIES: { slug: string; label: string }[] = [
  { slug: "atos-governador-al-2026-2027", label: "Atos do(a) Governador(a) — AL 2026-2027" },
  { slug: "atos-governador-al-2027-2028", label: "Atos do(a) Governador(a) — AL 2027-2028" },
  { slug: "atos-governador-al-2028-2029", label: "Atos do(a) Governador(a) — AL 2028-2029" },
  ...RGD_CATEGORIES,
  ...TREASURY_DOCUMENTS.map((item) => ({ slug: item.category, label: `Tesouraria — ${item.label}` })),
  { slug: "estatuto-lions-internacional", label: "Estatuto Lions Internacional" },
  { slug: "estatuto-dmlc", label: "Estatuto DMLC" },
  { slug: "estatuto-distrito-lc-11", label: "Estatuto Distrito LC-11" },
  { slug: "estatuto-padrao-clubes", label: "Estatuto Padrão dos Clubes" },
  { slug: "regulamento-sede", label: "Regulamento da Sede" },
  { slug: "documentos-diversos", label: "Documentos diversos" },
];

export type DocumentCategory = {
  id: string;
  slug: string;
  label: string;
  sort_order: number;
  active: boolean;
  parent_id?: string | null;
};

export type CategoryNode = DocumentCategory & { children: CategoryNode[]; depth: number };

/** Monta a árvore Categoria > Subcategoria a partir de parent_id. */
export function buildCategoryTree(list: DocumentCategory[]): CategoryNode[] {
  const byId = new Map<string, CategoryNode>();
  for (const c of list) byId.set(c.id, { ...c, children: [], depth: 0 });
  const roots: CategoryNode[] = [];
  for (const node of byId.values()) {
    const parent = node.parent_id ? byId.get(node.parent_id) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  const sortFn = (a: CategoryNode, b: CategoryNode) =>
    a.sort_order - b.sort_order || a.label.localeCompare(b.label);
  const walk = (nodes: CategoryNode[], depth: number) => {
    nodes.sort(sortFn);
    for (const n of nodes) {
      n.depth = depth;
      walk(n.children, depth + 1);
    }
  };
  walk(roots, 0);
  return roots;
}

/** Lista achatada em ordem hierárquica (útil para <select> e listagens). */
export function flattenCategoryTree(nodes: CategoryNode[]): CategoryNode[] {
  return nodes.flatMap((n) => [n, ...flattenCategoryTree(n.children)]);
}

/** Rótulo completo do caminho, ex: "RGDs e Convenção — AL 2026-2027 — 1ª RGD". */
export function categoryPathLabels(list: DocumentCategory[]): Record<string, string> {
  const byId = new Map(list.map((c) => [c.id, c]));
  const out: Record<string, string> = {};
  for (const c of list) {
    const parts = [c.label];
    let cur = c.parent_id ? byId.get(c.parent_id) : undefined;
    let guard = 0;
    while (cur && guard++ < 5) {
      parts.unshift(cur.label);
      cur = cur.parent_id ? byId.get(cur.parent_id) : undefined;
    }
    out[c.slug] = parts.join(" — ");
  }
  return out;
}


export function slugifyCategory(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Categorias cadastradas no painel admin (com fallback para a lista padrão). */
export function useDocumentCategories(opts?: { includeInactive?: boolean }) {
  const includeInactive = opts?.includeInactive ?? false;
  return useQuery({
    queryKey: ["document-categories", includeInactive ? "all" : "active"],
    queryFn: async () => {
      let q = (supabase as any).from("document_categories").select("*");
      if (!includeInactive) q = q.eq("active", true);
      const { data, error } = await q
        .order("sort_order", { ascending: true })
        .order("label", { ascending: true });
      if (error) throw error;
      const rows = (data ?? []) as DocumentCategory[];
      if (rows.length === 0) {
        return DOCUMENT_CATEGORIES.map((c, i) => ({
          id: c.slug,
          slug: c.slug,
          label: c.label,
          sort_order: (i + 1) * 10,
          active: true,
        })) as DocumentCategory[];
      }
      return rows;
    },
    staleTime: 30_000,
  });
}

export function useDocuments(category?: string) {
  return useQuery({
    queryKey: ["documents", category ?? "all"],
    queryFn: async () => {
      let q = (supabase as any).from("documents").select("*");
      if (category) q = q.eq("category", category);
      const { data, error } = await q
        .order("category", { ascending: true })
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as DocumentItem[];
    },
    staleTime: 30_000,
  });
}

