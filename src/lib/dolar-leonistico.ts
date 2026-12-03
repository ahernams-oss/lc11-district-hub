export const LIONS_EXCHANGE_PAGE =
  "https://www.lionsclubs.org/pt/resources-for-members/resource-center/exchange-rates";

/** Primeiro (mais recente) PDF listado na página de taxas de câmbio. */
export function latestPdfLink(markdown: string): { periodo: string; url: string } | null {
  const re = /\[([^\]]+)\]\((https:\/\/[^)\s]+\.pdf[^)\s]*)\)/i;
  const m = markdown.match(re);
  return m ? { periodo: m[1].trim(), url: m[2] } : null;
}

/** Taxa do Brasil (BRL por 1 USD) na tabela do PDF. */
export function brazilRate(markdown: string): number | null {
  const m = markdown.match(/Brazil[^\d\n]*?\(BRL\)[^\d\n]*?([\d.,]+\d)/i);
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function formatBRL(taxa: number): string {
  return taxa.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 6 });
}
