import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type ContentKey =
  | "idll"
  | "lideres-lions-internacional"
  | "lideres-area-iii"
  | "lideres-dmlc"
  | "home"
  | "lions-internacional"
  | "sobre"
  | "historia"
  | "gat"
  | "assessoria"
  | "ex-governadores"
  | "governador"
  | "vice-governador-1"
  | "vice-governador-2"
  | "lcif"
  | "conexao-solidaria"
  | "conexao-solidaria-menu"
  | "aliancas-que-transformam"
  | "nossas-categorias-de-parceria"
  | "parceria-institucional"
  | "parceiro-diamante"
  | "parceiro-ouro"
  | "parceiro-prata"
  | "parceiro-bronze"
  | "midias-revista-lion"
  | "midias-publicacoes-assessorias"
  | "midias-informe-marketing"
  | "midias-cartaz-da-paz"
  | "contato";

export const CONTENT_LABELS: Record<ContentKey, string> = {
  idll: "IDLL — Instituto Distrital de Liderança Leonística",
  "lideres-lions-internacional": "Líderes Lions Internacional",
  "lideres-area-iii": "Líderes Área III",
  "lideres-dmlc": "Líderes DMLC",
  home: "Página Início (hero)",
  "lions-internacional": "Sobre o Lions Internacional",
  sobre: "Sobre o Distrito LC-11",
  historia: "Nossa História",
  gat: "GAT",
  assessoria: "Assessorias",
  "ex-governadores": "Galeria de Ex-Governadores",
  governador: "Página Governador (textos)",
  "vice-governador-1": "Página 1º Vice (textos)",
  "vice-governador-2": "Página 2º Vice (textos)",
  lcif: "Página LCIF",
  "conexao-solidaria": "Página Conexão Solidária",
  "conexao-solidaria-menu": "Submenus de Conexão Solidária",
  "aliancas-que-transformam": "Página Alianças que Transformam",
  "nossas-categorias-de-parceria": "Página Nossas Categorias de Parceria",
  "parceria-institucional": "Página Parceria Institucional",
  "parceiro-diamante": "Página Parceiro Diamante",
  "parceiro-ouro": "Página Parceiro Ouro",
  "parceiro-prata": "Página Parceiro Prata",
  "parceiro-bronze": "Página Parceiro Bronze",
  "midias-revista-lion": "Mídias — Revista Lion",
  "midias-publicacoes-assessorias": "Mídias — Publicações das Assessorias",
  "midias-informe-marketing": "Mídias — Informes",
  "midias-cartaz-da-paz": "Mídias — Cartaz da Paz",
  contato: "Fale Conosco (Contato)",
};

export type ConexaoMenuItem = { to: string; label: string };

export const DEFAULT_CONEXAO_SUBMENU: { items: ConexaoMenuItem[] } = {
  items: [
    { to: "/aliancas-que-transformam", label: "Alianças que Transformam" },
    { to: "/nossas-categorias-de-parceria", label: "Nossas Categorias de Parceria" },
    { to: "/parceria-institucional", label: "Parceria Institucional" },
    { to: "/parceiro-diamante", label: "Parceiro Diamante" },
    { to: "/parceiro-ouro", label: "Parceiro Ouro" },
    { to: "/parceiro-prata", label: "Parceiro Prata" },
    { to: "/parceiro-bronze", label: "Parceiro Bronze" },
  ],
};

export function useSiteContent<T extends Record<string, any>>(key: ContentKey, defaults: T) {
  const q = useQuery({
    queryKey: ["site_content", key],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_content")
        .select("data")
        .eq("key", key)
        .maybeSingle();
      if (error) throw error;
      return (data?.data ?? null) as T | null;
    },
    staleTime: 30_000,
  });
  return { ...defaults, ...(q.data ?? {}) } as T;
}

export async function saveSiteContent(key: ContentKey, data: Record<string, any>) {
  const { error } = await supabase
    .from("site_content")
    .upsert({ key, data, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function fetchSiteContent(key: ContentKey) {
  const { data } = await supabase
    .from("site_content")
    .select("data")
    .eq("key", key)
    .maybeSingle();
  return (data?.data ?? {}) as Record<string, any>;
}
