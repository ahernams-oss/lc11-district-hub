import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageHero } from "@/components/PageHero";
import { EmDesenvolvimento } from "@/components/EmDesenvolvimento";
import { FileText } from "lucide-react";
import { useDocuments, RGD_YEARS, RGD_ITEMS } from "@/lib/documents";
import { BreakableText } from "@/components/BreakableText";

import { DocumentDownloadButton } from "@/components/DocumentDownloadButton";
import { formatDocumentDate } from "@/lib/document-date";
import { TREASURY_DOCUMENTS } from "@/lib/treasury-documents";

type DocPageMeta = {
  eyebrow: string;
  title: string;
  description: string;
  category: string;
};

const rgdPages: Record<string, DocPageMeta> = Object.fromEntries(
  RGD_YEARS.flatMap((y) =>
    RGD_ITEMS.map((it) => [
      `rgds-convencao/al-${y}/${it.suffix}`,
      {
        eyebrow: `RGDs e Convenção — AL ${y}`,
        title: it.label,
        description: `${it.label} do Ano Leonístico ${y}.`,
        category: `rgds-convencao-al-${y}-${it.suffix}`,
      } satisfies DocPageMeta,
    ]),
  ),
);

const pages: Record<string, DocPageMeta> = {
  "documentos-diversos": {
    eyebrow: "Documentos",
    title: "Documentos diversos",
    description: "Arquivos e documentos diversos do Distrito LC-11 para download.",
    category: "documentos-diversos",
  },
  "atos-governador/al-2026-2027": {
    eyebrow: "Atos do(a) Governador(a)",
    title: "AL 2026-2027",
    description:
      "Atos oficiais do(a) Governador(a) referentes ao Ano Leonístico 2026-2027.",
    category: "atos-governador-al-2026-2027",
  },
  "atos-governador/al-2027-2028": {
    eyebrow: "Atos do(a) Governador(a)",
    title: "AL 2027-2028",
    description:
      "Atos oficiais do(a) Governador(a) referentes ao Ano Leonístico 2027-2028.",
    category: "atos-governador-al-2027-2028",
  },
  "atos-governador/al-2028-2029": {
    eyebrow: "Atos do(a) Governador(a)",
    title: "AL 2028-2029",
    description:
      "Atos oficiais do(a) Governador(a) referentes ao Ano Leonístico 2028-2029.",
    category: "atos-governador-al-2028-2029",
  },
  ...rgdPages,
  ...Object.fromEntries(TREASURY_DOCUMENTS.map((item) => [item.path, {
    eyebrow: "Tesouraria",
    title: item.label,
    description: `Documentos da Tesouraria do Distrito LC-11 referentes ao Ano Leonístico ${item.year}.`,
    category: item.category,
  } satisfies DocPageMeta])),
  "estatuto-lions-internacional": {
    eyebrow: "Documento oficial",
    title: "Estatuto Lions Internacional",
    description:
      "Estatuto da Associação Internacional de Lions Clubes (Lions Clubs International).",
    category: "estatuto-lions-internacional",
  },
  "estatuto-dmlc": {
    eyebrow: "Documento oficial",
    title: "Estatuto DMLC",
    description: "Estatuto do Distrito Múltiplo LC.",
    category: "estatuto-dmlc",
  },
  "estatuto-distrito-lc-11": {
    eyebrow: "Documento oficial",
    title: "Estatuto Distrito LC-11",
    description: "Estatuto do Distrito LC-11.",
    category: "estatuto-distrito-lc-11",
  },
  "estatuto-padrao-clubes": {
    eyebrow: "Documento oficial",
    title: "Estatuto Padrão dos Clubes",
    description: "Estatuto padrão aplicável aos Lions Clubes.",
    category: "estatuto-padrao-clubes",
  },
  "regulamento-sede": {
    eyebrow: "Documento oficial",
    title: "Regulamento da Sede",
    description: "Regulamento da Sede do Distrito LC-11.",
    category: "regulamento-sede",
  },
};


export const Route = createFileRoute("/documentos/$")({
  loader: ({ params }) => {
    const slug = (params._splat ?? "").toLowerCase();
    const page = pages[slug];
    if (!page) throw notFound();
    return { slug, page };
  },
  head: ({ loaderData }) => {
    const t = loaderData?.page.eyebrow === "Tesouraria" ? `Tesouraria — ${loaderData.page.title}` : loaderData?.page.title ?? "Documento";
    return {
      meta: [
        { title: `${t} — Distrito LC-11` },
        { name: "description", content: loaderData?.page.description ?? "" },
        { property: "og:title", content: `${t} — Distrito LC-11` },
        { property: "og:description", content: loaderData?.page.description ?? "" },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: DocumentoPage,
  notFoundComponent: () => (
    <EmDesenvolvimento description="Esta página de documentos ainda não está disponível. Em breve ela estará no ar com os arquivos para download." />
  ),
});

function DocumentoPage() {
  const { page } = Route.useLoaderData();
  const { data: docs = [], isLoading } = useDocuments(page.category);

  return (
    <>
      <PageHero eyebrow={page.eyebrow} title={page.title} description={page.description} />

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {isLoading ? (
          <p className="text-muted-foreground">Carregando documentos...</p>
        ) : docs.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-md border border-dashed bg-card/50 py-16 text-center">
            <FileText className="h-12 w-12 text-muted-foreground/40" />
            <div>
              <h2 className="font-display text-xl font-bold">Nenhum documento publicado</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Os documentos desta seção serão disponibilizados em breve.
              </p>
            </div>
          </div>
        ) : (
          <ul className="grid gap-4">
            {docs.map((d) => {
              return (
                <li
                  key={d.id}
                  className="flex flex-col gap-3 rounded-md border bg-card p-4 sm:flex-row sm:items-start"
                >
                  <FileText className="h-6 w-6 shrink-0 text-primary" />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-lg font-semibold"><BreakableText text={d.title} /></h3>
                    {formatDocumentDate(d.document_date) && (
                      <p className="mt-1 text-xs font-semibold text-foreground">Data do documento: {formatDocumentDate(d.document_date)}</p>
                    )}
                    {d.description && (
                      <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">
                        <BreakableText text={d.description} />
                      </p>
                    )}
                  </div>
                  <DocumentDownloadButton document={d} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
