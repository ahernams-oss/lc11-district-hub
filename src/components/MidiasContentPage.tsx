import { BreakableText } from "@/components/BreakableText";
import { MidiasPublicationList } from "@/components/MidiasPublicationList";
import { PageHero } from "@/components/PageHero";
import { useSiteContent } from "@/lib/content";
import type { MidiasContentKey } from "@/lib/midias";

export function MidiasContentPage({
  contentKey,
  title,
  description,
}: {
  contentKey: MidiasContentKey;
  title: string;
  description: string;
}) {
  const content = useSiteContent(contentKey, {
    eyebrow: "Mídias",
    title,
    description,
    body: "",
    image_url: "",
  });
  return (
    <>
      <PageHero eyebrow={content.eyebrow} title={content.title} description={content.description} />
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        {content.image_url && (
          <img
            src={content.image_url}
            alt={content.title}
            width={960} height={540} loading="lazy"
            className="mx-auto mb-10 max-h-[560px] w-auto max-w-full rounded-xl object-contain shadow-card"
          />
        )}
        <div className="leading-relaxed text-foreground/80"><BreakableText text={content.body || ""} /></div>
        <MidiasPublicationList contentKey={contentKey} />
      </section>
    </>
  );
}
