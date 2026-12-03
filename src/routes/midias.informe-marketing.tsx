import { createFileRoute } from "@tanstack/react-router";
import { MidiasContentPage } from "@/components/MidiasContentPage";

export const Route = createFileRoute("/midias/informe-marketing")({
  head: () => ({
    meta: [
      { title: "Informe Marketing — Mídias — Distrito LC-11" },
      { name: "description", content: "Informes, materiais e orientações de marketing do Distrito LC-11." },
      { property: "og:title", content: "Informe Marketing — Distrito LC-11" },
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
      title="Informe Marketing"
      description="Informes, materiais e orientações de marketing do Distrito LC-11."
    />
  );
}
