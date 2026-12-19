import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ExternalLink, Newspaper } from "lucide-react";
import { MIDIAS_CONTENT_PAGES } from "@/lib/midias";

export const Route = createFileRoute("/admin/midias")({
  head: () => ({
    meta: [
      { title: "Mídias — Painel Admin LC-11" },
      { name: "description", content: "Gerenciamento das páginas de Mídias do Distrito LC-11." },
      { property: "og:title", content: "Mídias — Painel Admin LC-11" },
      { property: "og:description", content: "Gerenciamento das páginas de Mídias do Distrito LC-11." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminMidiasPage,
});

function AdminMidiasPage() {
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Mídias</h1>
          <p className="mt-2 text-muted-foreground">
            Gerencie as notícias e o conteúdo das páginas do menu Mídias.
          </p>
        </div>
        <Link to="/midias" className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm hover:bg-surface">
          Ver no site <ExternalLink className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-6 grid gap-3">
        <Link
          to="/admin/noticias"
          className="flex items-center gap-4 rounded-md border border-border bg-card px-4 py-4 hover:border-primary"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Newspaper className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-foreground">Notícias</span>
            <span className="block text-xs text-muted-foreground">Cadastre, edite e publique notícias do distrito.</span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Link>

        <Link
          to="/admin/cartaz-da-paz"
          className="flex items-center gap-4 rounded-md border border-border bg-card px-4 py-4 hover:border-primary"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-foreground">Cartaz da Paz</span>
            <span className="block text-xs text-muted-foreground">/midias/cartaz-da-paz · Galeria de imagens</span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Link>

        {MIDIAS_CONTENT_PAGES.map((page) => (
          <Link
            key={page.key}
            to="/admin/midias-publicacoes/$key"
            params={{ key: page.key }}
            className="flex items-center gap-4 rounded-md border border-border bg-card px-4 py-4 hover:border-primary"
          >
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-foreground">{page.label}</span>
              <span className="block text-xs text-muted-foreground">{page.path} · Várias publicações · Cadastro e edição</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
          </Link>
        ))}
      </div>
    </div>
  );
}
