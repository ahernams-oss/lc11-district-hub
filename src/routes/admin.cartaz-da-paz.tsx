import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ExternalLink, Loader2, Trash2, Upload } from "lucide-react";
import { fetchSiteContent, saveSiteContent } from "@/lib/content";
import { CARTAZ_DA_PAZ_KEY, uploadCartazImage, type CartazImage } from "@/lib/cartaz-da-paz";

export const Route = createFileRoute("/admin/cartaz-da-paz")({
  head: () => ({ meta: [{ title: "Cartaz da Paz — Painel Admin LC-11" }, { name: "robots", content: "noindex" }] }),
  component: AdminCartazPage,
});

function AdminCartazPage() {
  const qc = useQueryClient();
  const [intro, setIntro] = useState("");
  const [images, setImages] = useState<CartazImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(0);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchSiteContent(CARTAZ_DA_PAZ_KEY).then((d) => {
      setIntro(String(d.intro ?? ""));
      setImages(Array.isArray(d.images) ? d.images : []);
      setLoading(false);
    });
  }, []);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setMsg(null);
    const list = Array.from(files);
    setUploading(list.length);
    const errors: string[] = [];
    for (const f of list) {
      try {
        const url = await uploadCartazImage(f);
        setImages((prev) => [...prev, { url, title: f.name.replace(/\.[^.]+$/, "") }]);
      } catch (e) {
        errors.push(e instanceof Error ? e.message : String(e));
      }
      setUploading((n) => n - 1);
    }
    setMsg(errors.length ? `Algumas imagens falharam: ${errors.join("; ")}` : "Imagens enviadas. Clique em Salvar para publicar.");
  }

  const update = (i: number, patch: Partial<CartazImage>) => setImages((p) => p.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: number) => setImages((p) => { const n = [...p]; const j = i + d; if (j < 0 || j >= n.length) return p; [n[i], n[j]] = [n[j]!, n[i]!]; return n; });

  async function save() {
    setSaving(true); setMsg(null);
    try {
      await saveSiteContent(CARTAZ_DA_PAZ_KEY, { intro, images });
      await qc.invalidateQueries({ queryKey: ["site_content", CARTAZ_DA_PAZ_KEY] });
      setMsg("Galeria salva e publicada.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Erro ao salvar");
    } finally { setSaving(false); }
  }

  if (loading) return <p className="text-muted-foreground">Carregando…</p>;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Cartaz da Paz</h1>
          <p className="mt-2 text-muted-foreground">Envie as imagens dos cartazes. PNG, JPEG, WEBP ou GIF, até 10 MB cada.</p>
        </div>
        <Link to="/midias/cartaz-da-paz" className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm hover:bg-surface">Ver no site <ExternalLink className="h-4 w-4" /></Link>
      </div>

      <label className="mt-6 block text-sm font-medium">Texto de apresentação (opcional)
        <textarea value={intro} onChange={(e) => setIntro(e.target.value)} rows={3} className="mt-1 w-full rounded-md border border-border bg-background p-2 text-sm" />
      </label>

      <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border p-8 text-center hover:border-primary">
        {uploading > 0 ? <Loader2 className="h-6 w-6 animate-spin text-primary" /> : <Upload className="h-6 w-6 text-primary" />}
        <span className="font-medium">{uploading > 0 ? `Enviando… (${uploading} restante(s))` : "Selecionar imagens (pode escolher várias)"}</span>
        <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple className="sr-only" disabled={uploading > 0} onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
      </label>

      {msg && <p className="mt-3 text-sm text-muted-foreground">{msg}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((img, i) => (
          <div key={img.url + i} className="overflow-hidden rounded-lg border border-border bg-card">
            <img src={img.url} alt="" loading="lazy" className="h-48 w-full bg-muted object-contain" />
            <div className="space-y-2 p-3">
              <input value={img.title ?? ""} onChange={(e) => update(i, { title: e.target.value })} placeholder="Título" className="w-full rounded-md border border-border bg-background px-2 py-1 text-sm" />
              <input value={img.author ?? ""} onChange={(e) => update(i, { author: e.target.value })} placeholder="Autor(a)" className="w-full rounded-md border border-border bg-background px-2 py-1 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <input value={img.club ?? ""} onChange={(e) => update(i, { club: e.target.value })} placeholder="Clube" className="min-w-0 rounded-md border border-border bg-background px-2 py-1 text-sm" />
                <input value={img.year ?? ""} onChange={(e) => update(i, { year: e.target.value })} placeholder="Ano" className="min-w-0 rounded-md border border-border bg-background px-2 py-1 text-sm" />
              </div>
              <div className="flex justify-between">
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} aria-label="Mover para cima" className="rounded border p-1.5 hover:bg-surface"><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" onClick={() => move(i, 1)} aria-label="Mover para baixo" className="rounded border p-1.5 hover:bg-surface"><ArrowDown className="h-4 w-4" /></button>
                </div>
                <button type="button" onClick={() => { if (confirm("Remover esta imagem?")) setImages((p) => p.filter((_, j) => j !== i)); }} aria-label="Remover" className="rounded border p-1.5 text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="sticky bottom-0 mt-6 flex justify-end border-t border-border bg-background py-3">
        <button type="button" onClick={save} disabled={saving || uploading > 0} className="rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Salvando…" : "Salvar"}</button>
      </div>
    </div>
  );
}
