import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NewsPhotoGallery({ photos, title }: { photos: string[]; title: string }) {
  const [ref, api] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  useEffect(() => {
    if (!api) return;
    const update = () => setSelected(api.selectedScrollSnap());
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => { api.off("select", update); api.off("reInit", update); };
  }, [api]);
  useEffect(() => {
    if (!api || paused || interacting || photos.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => { if (!document.hidden) api.scrollNext(); }, 5000);
    return () => window.clearInterval(timer);
  }, [api, paused, interacting, photos.length, selected]);

  if (!photos.length) return null;
  return (
    <section className="mt-8" aria-label="Galeria de fotos da notícia" aria-roledescription="carrossel"
      onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}
      onFocusCapture={() => setInteracting(true)} onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setInteracting(false); }}>
      <div ref={ref} className="overflow-hidden rounded-lg border border-border bg-muted">
        <div className="flex touch-pan-y">
          {photos.map((url, index) => <div key={`${url}-${index}`} className="min-w-0 flex-[0_0_100%]" role="group" aria-label={`Foto ${index + 1} de ${photos.length}`}>
            <img src={url} alt={`${title} — foto ${index + 1}`} className="aspect-[4/3] w-full object-contain sm:aspect-[16/9]" loading="lazy" />
          </div>)}
        </div>
      </div>
      {photos.length > 1 && <div className="mt-3 flex items-center justify-center gap-3">
        <Button variant="outline" size="icon" aria-label="Foto anterior" title="Foto anterior" onClick={() => api?.scrollPrev()}><ChevronLeft /></Button>
        <span className="min-w-16 text-center text-sm text-muted-foreground" aria-live={paused ? "polite" : "off"}>{selected + 1} / {photos.length}</span>
        <Button variant="outline" size="icon" aria-label="Próxima foto" title="Próxima foto" onClick={() => api?.scrollNext()}><ChevronRight /></Button>
        <Button variant="ghost" size="icon" aria-label={paused ? "Retomar troca de fotos" : "Pausar troca de fotos"} title={paused ? "Retomar troca de fotos" : "Pausar troca de fotos"} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</Button>
      </div>}
    </section>
  );
}