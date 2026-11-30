import { Link } from "@tanstack/react-router";
import { Construction } from "lucide-react";

export function EmDesenvolvimento({
  description = "Esta página ainda está em construção. Em breve ela estará disponível com o conteúdo completo.",
  showHome = true,
}: {
  description?: string;
  showHome?: boolean;
}) {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8">
      <div className="w-full rounded-xl border border-dashed border-border bg-card/60 px-6 py-14 sm:px-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Construction className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Aviso
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-foreground sm:text-4xl">
          Em desenvolvimento
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
        {showHome && (
          <div className="mt-8">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Ir para o início
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
