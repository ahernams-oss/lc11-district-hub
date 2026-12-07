import type { ReactNode } from "react";
import { BreakableText } from "@/components/BreakableText";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
  image,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
  image?: { src: string; alt: string };
}) {
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute inset-0 opacity-20" aria-hidden>
        <div className="absolute -left-32 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-gold blur-3xl" />
        <div className="absolute -right-24 top-0 h-72 w-72 rounded-full bg-primary-deep blur-3xl" />
      </div>
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        {image && (
          <img
            src={image.src}
            alt={image.alt}
            className="pointer-events-none absolute right-0 top-1/2 hidden w-56 -translate-y-1/2 select-none drop-shadow-[0_12px_28px_rgba(0,0,0,0.35)] lg:block lg:w-64 xl:w-80"
          />
        )}
        {eyebrow && (
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold sm:text-base">
            <BreakableText text={eyebrow} />
          </p>
        )}
        <h1 className="max-w-3xl font-display text-3xl font-bold leading-tight sm:text-5xl lg:text-6xl">
          <BreakableText text={title} />
        </h1>
        {description && (
          <p className="mt-4 max-w-2xl text-base leading-relaxed opacity-90 sm:mt-5 sm:text-lg">
            <BreakableText text={description} />
          </p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
