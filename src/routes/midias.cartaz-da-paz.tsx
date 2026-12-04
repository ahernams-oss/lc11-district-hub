import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import { useSiteContent } from "@/lib/content";
import { CARTAZ_DA_PAZ_KEY, CARTAZ_DEFAULTS, type CartazContent } from "@/lib/cartaz-da-paz";
import { BreakableText } from "@/components/BreakableText";

export const Route = createFileRoute("/midias/cartaz-da-paz")({
  head: () => ({
    meta: [
      { title: "Cartaz da Paz — Mídias — Distrito LC-11" },
      { name: "description", content: "Galeria de cartazes do Concurso Cartaz da Paz do Distrito LC-11." },
      { property: "og:title", content: "Cartaz da Paz — Distrito LC-11" },
      { property: "og:description", content: "Galeria de cartazes do Concurso Cartaz da Paz do Distrito LC-11." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "/midias/cartaz-da-paz" }],
  }),
  component: CartazDaPazPage,
});

function CartazDaPazPage() {
  const content = useSiteContent<CartazContent>(CARTAZ_DA_PAZ_KEY, CARTAZ_DEFAULTS);
  const images = (content.images ?? []).filter((i) => i?.url);
  const [open, setOpen] = useState<number | null>(null);
  const current = open === null ? null : images[open];

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % images.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + images.length) % images.length));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, images.length]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-primary">Cartaz da Paz</h1>
      {content.intro ? (
        <p className="mt-3 max-w-3xl whitespace-pre-line text-muted-foreground"><BreakableText text={content.intro} /></p>
      ) : null}

      {images.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground">Em desenvolvimento</p>
      ) : (
        <div className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
          {images.map((img, i) => (
            <figure key={img.url + i} className="mb-4 break-inside-avoid overflow-hidden rounded-lg border border-border bg-card shadow-sm">
              <button type="button" onClick={() => setOpen(i)} className="block w-full bg-muted" aria-label={`Ampliar ${img.title || `cartaz ${i + 1}`}`}>
                <img src={img.url} alt={img.title || `Cartaz da Paz ${i + 1}`} loading={i < 4 ? "eager" : "lazy"} decoding="async" className="h-auto w-full transition-transform duration-300 hover:scale-[1.02]" />
              </button>
              {(img.title || img.author || img.club || img.year) && (
                <figcaption className="space-y-0.5 p-3 text-sm">
                  {img.title && <p className="font-semibold text-foreground"><BreakableText text={img.title} /></p>}
                  {img.author && <p className="text-muted-foreground"><BreakableText text={img.author} /></p>}
                  {(img.club || img.year) && <p className="text-xs text-muted-foreground"><BreakableText text={[img.club, img.year].filter(Boolean).join(" · ")} /></p>}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}

      {current && open !== null && (
        <div role="dialog" aria-modal="true" aria-label="Cartaz ampliado" className="fixed inset-0 z-[100] flex flex-col bg-foreground/95 p-4" onClick={() => setOpen(null)}>
          <div className="flex items-center justify-between gap-3 text-background" onClick={(e) => e.stopPropagation()}>
            <p className="min-w-0 truncate text-sm"><BreakableText text={current.title || `Cartaz ${open + 1}`} /> <span className="opacity-60">({open + 1}/{images.length})</span></p>
            <div className="flex shrink-0 gap-2">
              <a href={current.url} download target="_self" className="rounded-md p-2 hover:bg-background/10" aria-label="Baixar imagem"><Download className="h-5 w-5" /></a>
              <button type="button" onClick={() => setOpen(null)} className="rounded-md p-2 hover:bg-background/10" aria-label="Fechar"><X className="h-5 w-5" /></button>
            </div>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center">
            {images.length > 1 && (
              <button type="button" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + images.length) % images.length); }} className="absolute left-0 rounded-full bg-background/10 p-2 text-background hover:bg-background/20" aria-label="Anterior"><ChevronLeft className="h-6 w-6" /></button>
            )}
            <img src={current.url} alt={current.title || "Cartaz da Paz"} className="max-h-full max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
            {images.length > 1 && (
              <button type="button" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % images.length); }} className="absolute right-0 rounded-full bg-background/10 p-2 text-background hover:bg-background/20" aria-label="Próximo"><ChevronRight className="h-6 w-6" /></button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
