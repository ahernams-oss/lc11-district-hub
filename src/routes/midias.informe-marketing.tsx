import { createFileRoute } from "@tanstack/react-router";
import { midiasPublicationsOptions } from "@/lib/midias-publications";
import { MidiasContentPage } from "@/components/MidiasContentPage";

export const Route = createFileRoute("/midias/informe-marketing")({
  loader: ({ context }) => context.queryClient.ensureInfiniteQueryData(midiasPublicationsOptions("midias-informe-marketing")),
  errorComponent: () => <p role="alert" className="p-8">Não foi possível carregar as publicações. Atualize a página para tentar novamente.</p>,
  notFoundComponent: () => <p className="p-8">Página não encontrada.</p>,
  head: () => ({
    meta: [
      { title: "Informes — Mídias — Distrito LC-11" },
      { name: "description", content: "Informes, materiais e orientações de marketing do Distrito LC-11." },
      { property: "og:title", content: "Informes — Distrito LC-11" },
      { property: "og:description", content: "Consulte os informes e materiais de marketing do Distrito LC-11." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "/midias/informe-marketing" }],
  }),
  component: InformeMarketingPage,
});

function InformeMarketingPage() {
  return (
    <MidiasContentPage
      contentKey="midias-informe-marketing"
      title="Informes"
      description="Informes, materiais e orientações de marketing do Distrito LC-11."
    />
  );
}
