import { Link } from "@tanstack/react-router";
import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { BreakableText } from "./BreakableText";
import { Button } from "./ui/button";
import { midiasPublicationsOptions } from "@/lib/midias-publications";
import type { MidiasContentKey } from "@/lib/midias";

import { RevistaPdfDownloadButton } from "./RevistaPdfDownloadButton";

export function MidiasPublicationList({ contentKey }: { contentKey: MidiasContentKey }) {
  const query = useSuspenseInfiniteQuery(midiasPublicationsOptions(contentKey));
  const publications = query.data.pages.flatMap((page) => page.items);
  return <section aria-label="Publicações" className="mt-10">
    <h2 className="font-display text-2xl font-bold">Publicações</h2>
    {publications.length === 0 && <p className="mt-6 text-muted-foreground">Nenhuma publicação disponível no momento.</p>}
    <div className="mt-6 grid gap-6 sm:grid-cols-2">
      {publications.map((item) => <article key={item.id} className="min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        {item.image_url && <img src={item.image_url} alt={item.title.replace(/\*\*/g, "")} width={640} height={360} loading="lazy" className="aspect-video w-full bg-muted object-contain" />}
        <div className="space-y-4 p-6">
          <h3 className="break-words font-display text-xl font-bold"><BreakableText text={item.title} /></h3>
          {item.description && <p className="break-words text-muted-foreground"><BreakableText text={item.description} /></p>}
          {item.pdf_path && <RevistaPdfDownloadButton id={item.id} />}
          <Link to="/paginas/$slug" params={{ slug: item.slug }} className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Ler publicação</Link>
        </div>
      </article>)}
    </div>
    {query.hasNextPage && <Button variant="outline" className="mt-6" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>{query.isFetchingNextPage ? "Carregando..." : "Carregar mais publicações"}</Button>}
    {query.isFetchNextPageError && <p role="alert" className="mt-4 text-destructive">Não foi possível carregar mais publicações. Tente novamente.</p>}
  </section>;
}
