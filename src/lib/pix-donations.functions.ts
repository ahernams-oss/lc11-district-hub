import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { descricaoDoacaoPix } from "./pix-donations";

/** Doador informa um PIX feito: vira lançamento pendente em Contas a Receber para conferência no extrato. */
export const informarDoacaoPix = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({
      destino: z.enum(["LCIF", "LC11"]),
      valorCents: z.number().int().min(500).max(100_000_000),
      nome: z.string().trim().min(2).max(120),
      email: z.string().trim().email().max(200).optional().or(z.literal("")),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: distrito } = await supabaseAdmin
      .from("distritos").select("id").eq("ativo", true).order("ordem").limit(1).maybeSingle();
    const hoje = new Date().toISOString();
    const { error } = await supabaseAdmin.from("fin_contas_receber").insert({
      descricao: descricaoDoacaoPix(data.destino),
      valor: data.valorCents,
      vencimento: hoje.slice(0, 10),
      competencia: hoje.slice(0, 7),
      status: "pendente",
      pagador: data.nome,
      documento: `PIX-${data.destino}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      observacoes: `Informado pelo doador pelo site${data.email ? ` (${data.email})` : ""}. Conferir no extrato e marcar como recebido.`,
      distrito_id: (distrito as { id: string } | null)?.id ?? null,
    });
    if (error) {
      console.error("Falha ao registrar doação PIX:", error);
      return { ok: false as const };
    }
    return { ok: true as const };
  });
