import { brazilRate, latestPdfLink, LIONS_EXCHANGE_PAGE } from "./dolar-leonistico";

const GATEWAY = "https://connector-gateway.lovable.dev/firecrawl/v2";
const FIRECRAWL_DIRECT = "https://api.firecrawl.dev/v2";
const CHECK_EVERY_MS = 6 * 60 * 60 * 1000;

async function scrape(url: string): Promise<string> {
  const lovable = process.env["LOVABLE_API_KEY"];
  const fc = process.env["FIRECRAWL_API_KEY"];
  if (!fc) throw new Error("Firecrawl não configurado");
  const body = JSON.stringify({ url, formats: ["markdown"], maxAge: 0 });
  // With LOVABLE_API_KEY use the Lovable gateway; on a self-hosted server call Firecrawl directly.
  const res = lovable
    ? await fetch(`${GATEWAY}/scrape`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${lovable}`, "X-Connection-Api-Key": fc },
        body,
      })
    : await fetch(`${FIRECRAWL_DIRECT}/scrape`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${fc}` },
        body,
      });
  if (!res.ok) throw new Error(`Firecrawl [${res.status}]: ${(await res.text()).slice(0, 300)}`);
  const json = (await res.json()) as { data?: { markdown?: string } };
  return json.data?.markdown ?? "";
}

export async function readDolarLeonistico(force = false) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: check } = await supabaseAdmin.from("dolar_leonistico_checagem").select("checked_at").eq("id", 1).maybeSingle();
  const stale = !check || Date.now() - new Date(check.checked_at).getTime() > CHECK_EVERY_MS;
  if (force || stale) {
    await supabaseAdmin.from("dolar_leonistico_checagem").upsert({ id: 1, checked_at: new Date().toISOString(), last_error: null });
    try {
      const link = latestPdfLink(await scrape(LIONS_EXCHANGE_PAGE));
      if (!link) throw new Error("Nenhum PDF encontrado na página do Lions");
      const { data: existing } = await supabaseAdmin.from("dolar_leonistico").select("id").eq("pdf_url", link.url).maybeSingle();
      if (!existing) {
        const taxa = brazilRate(await scrape(link.url));
        if (!taxa) throw new Error("Taxa do Brasil não encontrada no PDF");
        await supabaseAdmin.from("dolar_leonistico").insert({ periodo: link.periodo, taxa, pdf_url: link.url });
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.error("Dólar leonístico:", msg);
      await supabaseAdmin.from("dolar_leonistico_checagem").update({ last_error: msg }).eq("id", 1);
    }
  }
  const { data } = await supabaseAdmin
    .from("dolar_leonistico").select("periodo, taxa, pdf_url, created_at")
    .order("created_at", { ascending: false }).limit(12);
  return (data ?? []).map((r) => ({ periodo: r.periodo, taxa: Number(r.taxa), pdf_url: r.pdf_url, created_at: r.created_at }));
}
