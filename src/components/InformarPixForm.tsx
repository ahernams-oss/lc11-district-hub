import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { informarDoacaoPix } from "@/lib/pix-donations.functions";
import { DESTINO_LABEL, type DestinoDoacao } from "@/lib/pix-donations";
import { Button } from "@/components/ui/button";

export function InformarPixForm({ destino, amountInCents }: { destino: DestinoDoacao; amountInCents: number }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const enviar = useServerFn(informarDoacaoPix);
  const m = useMutation({ mutationFn: () => enviar({ data: { destino, valorCents: amountInCents, nome, email } }) });

  if (m.data?.ok) {
    return <p role="status" className="mt-4 rounded-lg bg-primary-foreground/10 p-4 text-sm">Obrigado! Sua doação para {DESTINO_LABEL[destino]} foi informada e será conferida pela Tesouraria.</p>;
  }
  const valido = nome.trim().length >= 2 && amountInCents >= 500;
  return (
    <form className="mt-4 rounded-lg border border-primary-foreground/30 p-4" onSubmit={(e) => { e.preventDefault(); if (valido) m.mutate(); }}>
      <p className="text-sm font-semibold">Já fez o PIX? Informe para a Tesouraria</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <input aria-label="Seu nome" placeholder="Seu nome" value={nome} onChange={(e) => setNome(e.target.value)} className="rounded-md border border-primary-foreground/30 bg-primary-foreground/5 px-3 py-2 text-sm outline-none placeholder:text-primary-foreground/50 focus:border-gold" />
        <input aria-label="Seu e-mail (opcional)" type="email" placeholder="Seu e-mail (opcional)" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-md border border-primary-foreground/30 bg-primary-foreground/5 px-3 py-2 text-sm outline-none placeholder:text-primary-foreground/50 focus:border-gold" />
      </div>
      <Button type="submit" disabled={!valido || m.isPending} className="mt-3 w-full bg-gold font-semibold text-gold-foreground hover:bg-gold/90">
        Informar doação para {DESTINO_LABEL[destino]}
      </Button>
      {(m.isError || m.data?.ok === false) && <p className="mt-2 text-xs text-red-200">Não foi possível registrar agora. Tente novamente.</p>}
    </form>
  );
}
