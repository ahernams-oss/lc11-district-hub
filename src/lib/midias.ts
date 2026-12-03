export const MIDIAS_SUBMENU = [
  { to: "/noticias", label: "Notícias" },
  { to: "/midias/revista-lion", label: "Revista Lion" },
  { to: "/midias/publicacoes-das-assessorias", label: "Publicações das Assessorias" },
  { to: "/midias/informe-marketing", label: "Informe Marketing" },
] as const;

export const MIDIAS_CONTENT_PAGES = [
  {
    key: "midias-revista-lion",
    path: "/midias/revista-lion",
    label: "Revista Lion",
    description: "Edições e conteúdos da Revista Lion do Distrito LC-11.",
  },
  {
    key: "midias-publicacoes-assessorias",
    path: "/midias/publicacoes-das-assessorias",
    label: "Publicações das Assessorias",
    description: "Publicações e comunicados das Assessorias Distritais.",
  },
  {
    key: "midias-informe-marketing",
    path: "/midias/informe-marketing",
    label: "Informe Marketing",
    description: "Informes, materiais e orientações de marketing do Distrito LC-11.",
  },
] as const;

export type MidiasContentKey = (typeof MIDIAS_CONTENT_PAGES)[number]["key"];
