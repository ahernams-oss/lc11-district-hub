import { createFileRoute } from "@tanstack/react-router";
import { SubpagesAdmin } from "@/components/SubpagesAdmin";

export const Route = createFileRoute("/admin/subpaginas")({
  head: () => ({ meta: [
    { title: "Subpáginas — Painel LC-11" }, { name: "description", content: "Gerenciamento das subpáginas do Distrito LC-11." },
    { property: "og:title", content: "Subpáginas — Painel LC-11" }, { property: "og:description", content: "Gerenciamento de páginas e menus do Distrito LC-11." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: () => <SubpagesAdmin />,
});
