export type DestinoDoacao = "LCIF" | "LC11";

export const DESTINO_LABEL: Record<DestinoDoacao, string> = {
  LCIF: "LCIF",
  LC11: "Distrito LC-11",
};

/** Descrição usada no lançamento de Contas a Receber; identifica o destino no relatório. */
export function descricaoDoacaoPix(destino: DestinoDoacao): string {
  return `Doação PIX — ${DESTINO_LABEL[destino]}`;
}
