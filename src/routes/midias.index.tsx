import { createFileRoute, Link } from "@tanstack/react-router";
import { BarChart3, BookOpen, Megaphone, Newspaper } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { MIDIAS_SUBMENU } from "@/lib/midias";

export const Route = createFileRoute("/midias/")({
  head: () => ({
    meta: [
      { title: "Mídias — Distrito LC-11" },
      { name: "description", content: "Notícias, Revista Lion, publicações das Assessorias e Informe Marketing do Distrito LC-11." },
      { property: "og:title", content: "Mídias — Distrito LC-11" },
      { property: "og:description", content: "Acesse os canais de informação e publicações do Distrito LC-11." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "/midias" }],
  }),
  component: MidiasPage,
});

const icons = [Newspaper, BookOpen, Megaphone, BarChart3] as const;
const descriptions = [
  "Acompanhe as notícias e os comunicados oficiais do distrito.",
  "Acesse os conteúdos e as edições da Revista Lion.",
  "Confira as publicações das Assessorias Distritais.",
  "Consulte os informes e materiais de marketing.",
] as const;

function MidiasPage() {
  return (
    <>
      <PageHero
        eyebrow="Comunicação Distrital"
        title="Mídias"
        description="Informação, publicações e materiais oficiais do Distrito LC-11 em um só lugar."
      />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MIDIAS_SUBMENU.map((item, index) => {
            const Icon = icons[index] ?? Newspaper;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group rounded-xl border border-border bg-card p-6 shadow-card transition-transform hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="mt-5 font-display text-xl font-bold text-foreground group-hover:text-primary">
                  {item.label}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{descriptions[index]}</p>
                <span className="mt-5 inline-block text-sm font-semibold text-primary">Acessar →</span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
