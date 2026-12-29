import { Link } from '@tanstack/react-router';
import { BreakableText } from '@/components/BreakableText';
import { LeaderPin } from '@/components/LeaderPin';
import { EnlargeablePhoto } from '@/components/EnlargeablePhoto';
import { EmDesenvolvimento } from '@/components/EmDesenvolvimento';
import { ArrowLeft, ChevronLeft, ChevronRight, User } from 'lucide-react';
import { useLeader } from '@/lib/leaders';
import { useEffect, useState } from 'react';

export function InstitutionalLeaderBio({ id }: { id: string }) {
  const { data: leader, isLoading } = useLeader(id);
  const back = leader?.category === "idll" ? "/idll" : leader?.category === "lions_internacional" ? "/lideres-lions-internacional" : leader?.category === "area_iii" ? "/lideres-area-iii" : "/lideres-dmlc";
  const [lightbox, setLightbox] = useState<string | null>(null);
  const gallery = (leader?.gallery_urls ?? []).filter(Boolean);
  const pin = leader?.category === 'lions_internacional' || leader?.category === 'dmlc' ? leader.pin_url : null;
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    if (gallery.length <= 1) return;
    const t = setInterval(() => setSlide((s) => (s + 1) % gallery.length), 4000);
    return () => clearInterval(t);
  }, [gallery.length]);

  if (isLoading) {
    return <div className="mx-auto max-w-5xl px-4 py-16">Carregando...</div>;
  }
  if (!leader) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <Link to={back} className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>
        <EmDesenvolvimento
          showHome={false}
          description="Ainda não há dados cadastrados nesta página. Em breve ela estará disponível com o conteúdo completo."
        />
      </div>
    );
  }

  return (
    <section className={`mx-auto px-4 py-12 sm:px-6 lg:px-8 ${pin ? 'max-w-7xl' : 'max-w-5xl'}`}>
      <Link
        to={back}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> {leader.category === 'idll' ? 'Voltar ao IDLL' : 'Voltar aos líderes'}
      </Link>

      <div className={`mt-6 grid gap-8 md:grid-cols-[180px_minmax(0,1fr)] ${pin ? 'lg:grid-cols-[180px_minmax(0,1fr)_280px]' : ''}`}>
        <div className="flex flex-col items-center text-center">
          {leader.photo_url ? (
            <EnlargeablePhoto
              src={leader.photo_url}
              name={leader.name}
              className="h-28 w-28 rounded-full object-cover shadow-elegant"
            />
          ) : (
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-surface">
              <User className="h-12 w-12 text-muted-foreground/60" />
            </div>
          )}
          <div className="mt-4 w-full max-w-[14rem] rounded-xl border border-gold/40 bg-gradient-to-b from-gold/10 to-gold/5 p-3 text-center shadow-elegant">
            <h1 className="font-display text-base font-bold leading-tight text-foreground"><BreakableText text={leader.name} /></h1>
            {leader.club_name && (
              <div className="mt-1 text-xs font-medium text-muted-foreground">{leader.club_name}</div>
            )}
            {leader.year_label && (
              <div className="mt-1 text-xs font-semibold tracking-wide text-primary uppercase">{leader.year_label}</div>
            )}
            {leader.motto && (
              <div className="mt-2 border-t border-gold/30 pt-2 text-xs font-bold italic text-muted-foreground"><BreakableText text={leader.motto} /></div>
            )}
          </div>
        </div>

        <div className="min-w-0 break-words">
          {leader.role && <p className="mb-3 font-semibold text-primary"><BreakableText text={leader.role} /></p>}
          <h2 className="font-display text-xl font-bold text-foreground">{leader.category === 'idll' ? 'Currículo' : 'Biografia'}</h2>
          {leader.bio ? (
            <div className="mt-3 whitespace-pre-line text-foreground/90 leading-relaxed">
              <BreakableText text={leader.bio} />
            </div>
          ) : (
            <p className="mt-3 text-muted-foreground">{leader.category === 'idll' ? 'Currículo ainda não cadastrado.' : 'Biografia ainda não cadastrada.'}</p>
          )}
        </div>
        <LeaderPin url={pin} name={leader.name} />
      </div>

      {leader.message && <blockquote className="mt-8 whitespace-pre-line border-l-2 border-gold pl-4 italic"><BreakableText text={leader.message} /></blockquote>}
      {gallery.length > 0 && (
        <div className="mt-12">
          <h2 className="font-display text-xl font-bold text-foreground">Galeria de Fotos</h2>
          <div className="mx-auto mt-4 max-w-2xl overflow-hidden rounded-xl border border-border shadow-card">
            <div className="relative aspect-[4/3] bg-muted">
              {gallery.map((url, i) => (
                <img
                  key={url + i}
                  src={url}
                  alt={`Foto ${i + 1} de ${leader.name}`}
                  onClick={() => setLightbox(url)}
                  className={`absolute inset-0 h-full w-full cursor-pointer object-contain object-center transition-opacity duration-700 ${i === slide ? "opacity-100" : "opacity-0"}`}
                />
              ))}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setSlide((s) => (s - 1 + gallery.length) % gallery.length)}
                    aria-label="Foto anterior"
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-background/70 p-1.5 text-foreground hover:bg-background"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlide((s) => (s + 1) % gallery.length)}
                    aria-label="Próxima foto"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-background/70 p-1.5 text-foreground hover:bg-background"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
                    {gallery.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSlide(i)}
                        aria-label={`Ir para foto ${i + 1}`}
                        className={`h-1.5 rounded-full transition-all ${i === slide ? "w-5 bg-primary" : "w-1.5 bg-background/70"}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/80 p-4"
          onClick={() => setLightbox(null)}
        >
          <img src={lightbox} alt="" className="max-h-full max-w-full rounded-lg" />
        </div>
      )}
    </section>
  );
}
