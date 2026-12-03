import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { DollarSign } from "lucide-react";
import { getDolarLeonistico } from "@/lib/dolar-leonistico.functions";
import { formatBRL } from "@/lib/dolar-leonistico";

export function useDolarLeonistico() {
  const fn = useServerFn(getDolarLeonistico);
  return useQuery({ queryKey: ["dolar-leonistico"], queryFn: () => fn(), staleTime: 10 * 60 * 1000 });
}

export function DolarLeonisticoCard() {
  const { data } = useDolarLeonistico();
  const atual = data?.[0];
  if (!atual) return null;
  return (
    <Link to="/dolar-leonistico" className="flex items-center gap-4 rounded-2xl border border-gold/40 bg-card p-5 shadow-sm transition hover:shadow-md">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-gold"><DollarSign className="h-6 w-6" /></span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Dólar Leonístico — {atual.periodo}</p>
        <p className="font-display text-2xl font-bold text-primary">US$ 1 = R$ {formatBRL(atual.taxa)}</p>
      </div>
    </Link>
  );
}
