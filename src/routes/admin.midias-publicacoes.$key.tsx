import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SubpagesAdmin } from "@/components/SubpagesAdmin";
import { midiasPublicationSection } from "@/lib/midias";

export const Route = createFileRoute("/admin/midias-publicacoes/$key")({
  beforeLoad: ({ params }) => { if (!midiasPublicationSection(params.key)) throw notFound(); },
  head: ({ params }) => ({ meta: [
    { title: `${midiasPublicationSection(params.key)?.label ?? "Publicações"} — Painel LC-11` },
    { name: "description", content: "Cadastro de publicações dos submenus de Mídias do Distrito LC-11." },
    { property: "og:title", content: "Publicações de Mídias — Painel LC-11" },
    { property: "og:description", content: "Gerenciamento de publicações do Distrito LC-11." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  notFoundComponent: () => <p>Submenu não encontrado.</p>,
  component: MediaPublicationsAdmin,
});
function MediaPublicationsAdmin() {
  const { key } = Route.useParams();
  const section = midiasPublicationSection(key);
  if (!section) return null;
  return <>
    <Link to="/admin/midias" className="text-sm text-primary">Voltar para Mídias</Link>
    <p className="my-4 text-muted-foreground">Cadastre várias publicações neste submenu. Cada uma tem título, descrição, conteúdo, imagem e controle de publicação.</p>
    <div className="mb-6"><Link to="/admin/conteudo/$key" params={{ key }} className="text-sm text-primary underline">Editar texto de apresentação da página</Link></div>
    <SubpagesAdmin key={key} section={section} />
  </>;
}
