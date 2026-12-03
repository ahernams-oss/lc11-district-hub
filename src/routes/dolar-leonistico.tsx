import { createFileRoute } from "@tanstack/react-router";
import { FileDown } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { useDolarLeonistico } from "@/components/DolarLeonisticoCard";
import { formatBRL, LIONS_EXCHANGE_PAGE } from "@/lib/dolar-leonistico";

export const Route = createFileRoute("/dolar-leonistico")({
  head: () => ({
    meta: [
      { title: "Dólar Leonístico — Distrito LC-11" },
      { name: "description", content: "Taxa de câmbio oficial do Lions Clubs International para o Brasil, atualizada a cada nova publicação mensal." },
    ],
  }),
  component: DolarPage,
});

function DolarPage() {
  const { data, isLoading } = useDolarLeonistico();
  const [atual, ...anteriores] = data ?? [];
  return (
    <>
      <PageHero eyebrow="Tesouraria" title="Dólar Leonístico" description="Taxa oficial do Lions Clubs International para pagamentos e depósitos no Brasil." />
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {isLoading ? (
          <p className="text-muted-foreground">Carregando taxa…</p>
        ) : !atual ? (
          <p className="text-muted-foreground">Taxa ainda não disponível. Consulte o <a className="underline" href={LIONS_EXCHANGE_PAGE} target="_blank" rel="noreferrer">site do Lions</a>.</p>
        ) : (
          <>
            <div className="rounded-3xl border border-gold/40 bg-card p-8 text-center shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{atual.periodo}</p>
              <p className="mt-2 font-display text-4xl font-bold text-primary sm:text-5xl">US$ 1 = R$ {formatBRL(atual.taxa)}</p>
              <a href={atual.pdf_url} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary underline">
                <FileDown className="h-4 w-4" /> Ver PDF oficial
              </a>
            </div>
            {anteriores.length > 0 && (
              <div className="mt-10">
                <h2 className="mb-3 font-display text-xl font-bold">Meses anteriores</h2>
                <ul className="divide-y rounded-2xl border bg-card">
                  {anteriores.map((r) => (
                    <li key={r.pdf_url} className="flex justify-between gap-4 px-5 py-3">
                      <span>{r.periodo}</span><span className="font-semibold">R$ {formatBRL(r.taxa)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="mt-8 text-xs text-muted-foreground">Atualizado automaticamente a partir das publicações mensais do Lions Clubs International.</p>
          </>
        )}
      </section>
    </>
  );
}
