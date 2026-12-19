import { createFileRoute } from "@tanstack/react-router";
import { midiasPublicationsOptions } from "@/lib/midias-publications";
import { MidiasContentPage } from "@/components/MidiasContentPage";

export const Route = createFileRoute("/midias/publicacoes-das-assessorias")({
  loader: ({ context }) => context.queryClient.ensureInfiniteQueryData(midiasPublicationsOptions("midias-publicacoes-assessorias")),
  errorComponent: () => <p role="alert" className="p-8">Não foi possível carregar as publicações. Atualize a página para tentar novamente.</p>,
  notFoundComponent: () => <p className="p-8">Página não encontrada.</p>,
  head: () => ({
    meta: [
      { title: "Publicações das Assessorias — Mídias — Distrito LC-11" },
      { name: "description", content: "Publicações e comunicados das Assessorias Distritais do Distrito LC-11." },
      { property: "og:title", content: "Publicações das Assessorias — Distrito LC-11" },
      { property: "og:description", content: "Confira as publicações e os comunicados das Assessorias Distritais." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "/midias/publicacoes-das-assessorias" }],
  }),
  component: PublicacoesAssessoriasPage,
});

function PublicacoesAssessoriasPage() {
  return (
    <MidiasContentPage
      contentKey="midias-publicacoes-assessorias"
      title="Publicações das Assessorias"
      description="Publicações e comunicados das Assessorias Distritais."
    />
  );
}
