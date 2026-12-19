import { createFileRoute } from "@tanstack/react-router";
import { midiasPublicationsOptions } from "@/lib/midias-publications";
import { MidiasContentPage } from "@/components/MidiasContentPage";

export const Route = createFileRoute("/midias/revista-lion")({
  loader: ({ context }) => context.queryClient.ensureInfiniteQueryData(midiasPublicationsOptions("midias-revista-lion")),
  errorComponent: () => <p role="alert" className="p-8">Não foi possível carregar as publicações. Atualize a página para tentar novamente.</p>,
  notFoundComponent: () => <p className="p-8">Página não encontrada.</p>,
  head: () => ({
    meta: [
      { title: "Revista Lion — Mídias — Distrito LC-11" },
      { name: "description", content: "Edições e conteúdos da Revista Lion do Distrito LC-11." },
      { property: "og:title", content: "Revista Lion — Distrito LC-11" },
      { property: "og:description", content: "Acesse os conteúdos da Revista Lion do Distrito LC-11." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "/midias/revista-lion" }],
  }),
  component: RevistaLionPage,
});

function RevistaLionPage() {
  return (
    <MidiasContentPage
      contentKey="midias-revista-lion"
      title="Revista Lion"
      description="Edições e conteúdos da Revista Lion do Distrito LC-11."
    />
  );
}
