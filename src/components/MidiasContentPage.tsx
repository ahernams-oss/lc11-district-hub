import { BreakableText, normalizeBreaks } from "@/components/BreakableText";
import { EmDesenvolvimento } from "@/components/EmDesenvolvimento";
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
  const paragraphs = normalizeBreaks(content.body || "")
    .split("\n")
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  if (paragraphs.length === 0 && !content.image_url) {
    return (
      <EmDesenvolvimento
        description={`A página ${title} está em desenvolvimento. Em breve o conteúdo estará disponível.`}
      />
    );
  }

  return (
    <>
      <PageHero eyebrow={content.eyebrow} title={content.title} description={content.description} />
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        {content.image_url && (
          <img
            src={content.image_url}
            alt={content.title}
            className="mx-auto mb-10 max-h-[560px] w-auto max-w-full rounded-xl object-contain shadow-card"
          />
        )}
        <div className="space-y-6 leading-relaxed text-foreground/80">
          {paragraphs.map((paragraph, index) => (
            <p key={index}>
              <BreakableText text={paragraph} />
            </p>
          ))}
        </div>
      </section>
    </>
  );
}
