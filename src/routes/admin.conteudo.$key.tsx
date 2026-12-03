import { createFileRoute, Link, useParams, redirect } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { BreakHint } from "@/components/BreakHint";
import { useEffect, useState } from "react";
import { CONTENT_LABELS, type ContentKey, fetchSiteContent, saveSiteContent } from "@/lib/content";
import { uploadContentImage } from "@/lib/leaders";
import { ArrowLeft, ChevronLeft, ChevronRight, Upload } from "lucide-react";

export const Route = createFileRoute("/admin/conteudo/$key")({
  beforeLoad: ({ params }) => {
    const category = params.key === "lideres-lions-internacional" ? "lions_internacional"
      : params.key === "lideres-area-iii" ? "area_iii"
      : params.key === "lideres-dmlc" ? "dmlc" : null;
    if (category) throw redirect({ to: "/admin/lideres", search: { category }, replace: true });
  },
  head: ({ params }) => ({ meta: [
    { title: `${CONTENT_LABELS[params.key as ContentKey] ?? "Conteúdo"} — Painel Admin LC-11` },
    { name: "description", content: "Edição de conteúdo das páginas do Distrito LC-11." },
    { property: "og:title", content: `${CONTENT_LABELS[params.key as ContentKey] ?? "Conteúdo"} — Painel Admin LC-11` },
    { property: "og:description", content: "Edição de conteúdo das páginas do Distrito LC-11." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ContentEditor,
});

// Field definitions per content key
type Field = { name: string; label: string; type: "text" | "textarea" | "image" | "images" | "images_with_links" | "number" | "causes_list"; max?: number; linksField?: string; min?: number; help?: string };

const CAUSE_ICON_OPTIONS = [
  "Heart", "Droplet", "LifeBuoy", "Leaf", "HandHeart", "Utensils", "Eye", "Sparkles", "Brain", "Activity", "Users", "Calendar", "Trophy",
] as const;

const LEADERSHIP_FIELDS: Field[] = [
  { name: "eyebrow", label: "Sobre-título", type: "text" },
  { name: "title", label: "Título", type: "textarea" },
  { name: "description", label: "Descrição", type: "textarea" },
  { name: "body", label: "Texto da página", type: "textarea" },
  { name: "image_url", label: "Imagem (opcional)", type: "image" },
];

const FIELDS: Partial<Record<ContentKey, Field[]>> = {
  idll: LEADERSHIP_FIELDS,
  "lideres-lions-internacional": LEADERSHIP_FIELDS,
  "lideres-area-iii": LEADERSHIP_FIELDS,
  "lideres-dmlc": LEADERSHIP_FIELDS,
  "midias-revista-lion": LEADERSHIP_FIELDS,
  "midias-publicacoes-assessorias": LEADERSHIP_FIELDS,
  "midias-informe-marketing": LEADERSHIP_FIELDS,
  home: [
    { name: "hero_eyebrow", label: "Sobre-título (eyebrow)", type: "text" },
    { name: "hero_title", label: "Título principal", type: "textarea" },
    { name: "hero_description", label: "Descrição", type: "textarea" },
    { name: "hero_images", label: "Imagens do hero (até 20 - rotação automática)", type: "images_with_links", max: 20, linksField: "hero_image_links" },
    { name: "hero_rotation_seconds", label: "Tempo de rotação do banner (segundos)", type: "number", min: 1, help: "Quanto tempo cada imagem fica visível antes de passar para a próxima." },
    { name: "stat1_value", label: "Estatística 1 — valor", type: "text", help: "Ex: 40+" },
    { name: "stat1_label", label: "Estatística 1 — rótulo", type: "text" },
    { name: "stat2_value", label: "Estatística 2 — valor", type: "text" },
    { name: "stat2_label", label: "Estatística 2 — rótulo", type: "text" },
    { name: "stat3_value", label: "Estatística 3 — valor", type: "text" },
    { name: "stat3_label", label: "Estatística 3 — rótulo", type: "text" },
    { name: "stat4_value", label: "Estatística 4 — valor", type: "text" },
    { name: "stat4_label", label: "Estatística 4 — rótulo", type: "text" },
    { name: "partners_eyebrow", label: "Parceiros — sobre-título", type: "text" },
    { name: "partners_title", label: "Parceiros — título", type: "text" },
    { name: "partners_diamond", label: "Logos — Parceiros Diamante", type: "images_with_links", max: 12, linksField: "partners_diamond_links" },
    { name: "partners_gold", label: "Logos — Parceiros Ouro", type: "images_with_links", max: 12, linksField: "partners_gold_links" },
    { name: "partners_silver", label: "Logos — Parceiros Prata", type: "images_with_links", max: 12, linksField: "partners_silver_links" },
    { name: "partners_bronze", label: "Logos — Parceiros Bronze", type: "images_with_links", max: 12, linksField: "partners_bronze_links" },
    { name: "partners_institutional", label: "Logos — Parceiros Institucionais", type: "images_with_links", max: 12, linksField: "partners_institutional_links" },
    { name: "partners_rotation_seconds", label: "Tempo da passagem completa (segundos)", type: "number", min: 5, help: "Tempo para todas as marcas atravessarem a faixa da esquerda para a direita." },
    { name: "mission_eyebrow", label: "Missão — sobre-título", type: "text" },
    { name: "mission_title", label: "Missão — título", type: "textarea" },
    { name: "mission_text1", label: "Missão — parágrafo 1", type: "textarea" },
    { name: "mission_text2", label: "Missão — parágrafo 2", type: "textarea" },
    { name: "mission_cta", label: "Missão — texto do link", type: "text" },
    { name: "mission_card1", label: "Missão — card 1 (ex: 40+ clubes)", type: "text" },
    { name: "mission_card2", label: "Missão — card 2 (ex: 5 causas)", type: "text" },
    { name: "mission_card3", label: "Missão — card 3 (ex: 300+ ações/ano)", type: "text" },
    { name: "mission_card4", label: "Missão — card 4 (ex: 100 anos de história)", type: "text" },
    { name: "causes_eyebrow", label: "Causas — sobre-título", type: "text" },
    { name: "causes_title", label: "Causas — título", type: "textarea" },
    { name: "causes", label: "Causas globais (título, descrição e ordem)", type: "causes_list", help: "Arraste a ordem usando os botões ↑/↓. Suporta até 12 causas." },
  ],
  "lions-internacional": [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "body", label: "Texto da página", type: "textarea" },
  ],
  sobre: [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "body", label: "Texto da página", type: "textarea" },
  ],
  historia: [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "body", label: "Texto da página", type: "textarea" },
  ],
  gat: [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "body", label: "Texto da página", type: "textarea" },
  ],
  assessoria: [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "body", label: "Texto da página", type: "textarea" },
  ],
  "ex-governadores": [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
  ],
  governador: [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título da página", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
  ],
  "vice-governador-1": [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título da página", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
  ],
  "vice-governador-2": [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título da página", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
  ],
  lcif: [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "intro", label: "Texto de introdução", type: "textarea" },
    { name: "campaigns_title", label: "Título do bloco de campanhas", type: "text" },
    { name: "campaigns", label: "Campanhas (uma por linha)", type: "textarea" },
    { name: "footer_text", label: "Texto final / contato", type: "textarea" },
    { name: "image_url", label: "Imagem ilustrativa (opcional)", type: "image" },
  ],
  "conexao-solidaria": [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "intro", label: "Texto de introdução", type: "textarea" },
    { name: "highlights_title", label: "Título do bloco de destaques", type: "text" },
    { name: "highlights", label: "Destaques (um por linha)", type: "textarea" },
    { name: "footer_text", label: "Texto final / contato", type: "textarea" },
    { name: "image_url", label: "Imagem ilustrativa (opcional)", type: "image" },
  ],
  "aliancas-que-transformam": [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "intro", label: "Texto de introdução", type: "textarea" },
    { name: "highlights_title", label: "Título do bloco de destaques", type: "text" },
    { name: "highlights", label: "Destaques (um por linha)", type: "textarea" },
    { name: "footer_text", label: "Texto final / contato", type: "textarea" },
    { name: "image_url", label: "Imagem ilustrativa (opcional)", type: "image" },
  ],
  "nossas-categorias-de-parceria": [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "intro", label: "Texto de introdução", type: "textarea" },
    { name: "highlights_title", label: "Título do bloco de destaques", type: "text" },
    { name: "highlights", label: "Destaques (um por linha)", type: "textarea" },
    { name: "footer_text", label: "Texto final / contato", type: "textarea" },
    { name: "image_url", label: "Imagem ilustrativa (opcional)", type: "image" },
  ],
  "parceria-institucional": [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "intro", label: "Texto de introdução", type: "textarea" },
    { name: "highlights_title", label: "Título do bloco de destaques", type: "text" },
    { name: "highlights", label: "Destaques (um por linha)", type: "textarea" },
    { name: "footer_text", label: "Texto final / contato", type: "textarea" },
    { name: "partner_logos_title", label: "Título do bloco de parceiros", type: "text" },
    { name: "partner_logos", label: "Logos dos parceiros Institucionais (com link)", type: "images_with_links", max: 24, linksField: "partner_logos_links", help: "Cada logo pode ter um link para o site do parceiro. As logos também aparecem na faixa da página inicial." },
    { name: "image_url", label: "Imagem ilustrativa (opcional)", type: "image" },
  ],
  "parceiro-diamante": [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "intro", label: "Texto de introdução", type: "textarea" },
    { name: "highlights_title", label: "Título do bloco de destaques", type: "text" },
    { name: "highlights", label: "Destaques (um por linha)", type: "textarea" },
    { name: "footer_text", label: "Texto final / contato", type: "textarea" },
    { name: "partner_logos_title", label: "Título do bloco de parceiros", type: "text" },
    { name: "partner_logos", label: "Logos dos parceiros Diamante (com link)", type: "images_with_links", max: 24, linksField: "partner_logos_links", help: "Cada logo pode ter um link para o site do parceiro. As logos também aparecem na faixa da página inicial." },
    { name: "image_url", label: "Imagem ilustrativa (opcional)", type: "image" },
  ],
  "parceiro-ouro": [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "intro", label: "Texto de introdução", type: "textarea" },
    { name: "highlights_title", label: "Título do bloco de destaques", type: "text" },
    { name: "highlights", label: "Destaques (um por linha)", type: "textarea" },
    { name: "footer_text", label: "Texto final / contato", type: "textarea" },
    { name: "partner_logos_title", label: "Título do bloco de parceiros", type: "text" },
    { name: "partner_logos", label: "Logos dos parceiros Ouro (com link)", type: "images_with_links", max: 24, linksField: "partner_logos_links", help: "Cada logo pode ter um link para o site do parceiro. As logos também aparecem na faixa da página inicial." },
    { name: "image_url", label: "Imagem ilustrativa (opcional)", type: "image" },
  ],
  "parceiro-prata": [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "intro", label: "Texto de introdução", type: "textarea" },
    { name: "highlights_title", label: "Título do bloco de destaques", type: "text" },
    { name: "highlights", label: "Destaques (um por linha)", type: "textarea" },
    { name: "footer_text", label: "Texto final / contato", type: "textarea" },
    { name: "partner_logos_title", label: "Título do bloco de parceiros", type: "text" },
    { name: "partner_logos", label: "Logos dos parceiros Prata (com link)", type: "images_with_links", max: 24, linksField: "partner_logos_links", help: "Cada logo pode ter um link para o site do parceiro. As logos também aparecem na faixa da página inicial." },
    { name: "image_url", label: "Imagem ilustrativa (opcional)", type: "image" },
  ],
  "parceiro-bronze": [
    { name: "eyebrow", label: "Sobre-título", type: "text" },
    { name: "title", label: "Título", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "intro", label: "Texto de introdução", type: "textarea" },
    { name: "highlights_title", label: "Título do bloco de destaques", type: "text" },
    { name: "highlights", label: "Destaques (um por linha)", type: "textarea" },
    { name: "footer_text", label: "Texto final / contato", type: "textarea" },
    { name: "partner_logos_title", label: "Título do bloco de parceiros", type: "text" },
    { name: "partner_logos", label: "Logos dos parceiros Bronze (com link)", type: "images_with_links", max: 24, linksField: "partner_logos_links", help: "Cada logo pode ter um link para o site do parceiro. As logos também aparecem na faixa da página inicial." },
    { name: "image_url", label: "Imagem ilustrativa (opcional)", type: "image" },
  ],
  contato: [
    { name: "eyebrow", label: "Sobre-título (hero)", type: "text" },
    { name: "title", label: "Título (hero)", type: "textarea" },
    { name: "description", label: "Descrição (hero)", type: "textarea" },
    { name: "email", label: "E-mail de contato", type: "text" },
    { name: "phone", label: "Telefone", type: "text" },
    { name: "address", label: "Endereço da sede", type: "textarea" },
    { name: "form_title", label: "Título do formulário", type: "text" },
    { name: "success_message", label: "Mensagem após envio", type: "textarea" },
  ],
};

function ContentEditor() {
  const { key } = useParams({ from: "/admin/conteudo/$key" });
  const queryClient = useQueryClient();
  const ckey = key as ContentKey;
  const fields = FIELDS[ckey] ?? [];
  const [values, setValues] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchSiteContent(ckey).then((d) => {
      setValues(d as Record<string, any>);
      setLoading(false);
    });
  }, [ckey]);

  async function handleSave() {
    setSaving(true);
    setMsg(null);
    try {
      await saveSiteContent(ckey, values);
      await queryClient.invalidateQueries({ queryKey: ["site_content", ckey] });
      setMsg("Salvo com sucesso!");
    } catch (e: any) {
      setMsg("Erro: " + e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleImage(field: string, file: File) {
    setSaving(true);
    try {
      const url = await uploadContentImage(file);
      setValues((v) => ({ ...v, [field]: url }));
      setMsg("Imagem enviada. Clique em Salvar para confirmar.");
    } catch (e: any) {
      setMsg("Erro no upload: " + e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleAddImageToList(field: string, file: File, max: number) {
    setSaving(true);
    try {
      const url = await uploadContentImage(file);
      setValues((v) => {
        const list = Array.isArray(v[field]) ? [...v[field]] : [];
        if (list.length >= max) return v;
        list.push(url);
        return { ...v, [field]: list };
      });
      setMsg("Imagem adicionada. Clique em Salvar para confirmar.");
    } catch (e: any) {
      setMsg("Erro no upload: " + e.message);
    } finally {
      setSaving(false);
    }
  }

  function removeImageFromList(field: string, index: number) {
    setValues((v) => {
      const list = Array.isArray(v[field]) ? [...v[field]] : [];
      list.splice(index, 1);
      return { ...v, [field]: list };
    });
  }

  if (!CONTENT_LABELS[ckey]) {
    return <p>Página desconhecida.</p>;
  }

  return (
    <div className="max-w-3xl">
      <Link to="/admin/conteudo" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> Voltar
      </Link>
      <h1 className="mt-2 font-display text-2xl font-bold">{CONTENT_LABELS[ckey]}</h1>

      {loading ? (
        <p className="mt-6 text-muted-foreground">Carregando...</p>
      ) : (
        <div className="mt-6 space-y-5">
          {fields.map((f) => (
            <div key={f.name}>
              <label className="text-sm font-medium text-foreground">{f.label}</label>
              {f.type === "text" && (
                <input
                  type="text"
                  value={values[f.name] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
                />
              )}
              {f.type === "textarea" && (
                <>
                  <textarea
                    rows={f.name === "body" ? 12 : 3}
                    value={values[f.name] ?? ""}
                    onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 font-sans"
                  />
                  <BreakHint />
                </>
              )}
              {f.type === "image" && (
                <div className="mt-1 space-y-2">
                  {values[f.name] && (
                    <img src={values[f.name]} alt="" className="h-32 rounded-md object-cover" />
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-surface">
                    <Upload className="h-4 w-4" /> Enviar imagem
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleImage(f.name, e.target.files[0])}
                    />
                  </label>
                  {values[f.name] && (
                    <button
                      onClick={() => setValues((v) => ({ ...v, [f.name]: "" }))}
                      className="ml-2 text-xs text-destructive hover:underline"
                    >
                      Remover
                    </button>
                  )}
                </div>
              )}
              {f.type === "images" && (() => {
                const list: string[] = Array.isArray(values[f.name]) ? values[f.name] : [];
                const max = f.max ?? 5;
                return (
                  <div className="mt-1 space-y-3">
                    {list.length > 0 && (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {list.map((url, idx) => (
                          <div key={url + idx} className="relative">
                            <img src={url} alt="" className="h-28 w-full rounded-md object-cover" />
                            <button
                              type="button"
                              onClick={() => removeImageFromList(f.name, idx)}
                              className="absolute right-1 top-1 rounded bg-destructive px-2 py-0.5 text-xs font-semibold text-destructive-foreground"
                            >
                              Remover
                            </button>
                            <div className="absolute left-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-xs text-white">
                              {idx + 1}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">{list.length} / {max} imagens</p>
                    {list.length < max && (
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-surface">
                        <Upload className="h-4 w-4" /> Adicionar imagem
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => e.target.files?.[0] && handleAddImageToList(f.name, e.target.files[0], max)}
                        />
                      </label>
                    )}
                  </div>
                );
              })()}
              {f.type === "images_with_links" && (() => {
                const list: string[] = Array.isArray(values[f.name]) ? values[f.name] : [];
                const linksKey = f.linksField ?? `${f.name}_links`;
                const links: string[] = Array.isArray(values[linksKey]) ? values[linksKey] : [];
                const max = f.max ?? 10;
                const updateLink = (idx: number, val: string) => {
                  setValues((v) => {
                    const arr = Array.isArray(v[linksKey]) ? [...v[linksKey]] : [];
                    while (arr.length < list.length) arr.push("");
                    arr[idx] = val;
                    return { ...v, [linksKey]: arr };
                  });
                };
                const removeAt = (idx: number) => {
                  setValues((v) => {
                    const imgs = Array.isArray(v[f.name]) ? [...v[f.name]] : [];
                    const lnks = Array.isArray(v[linksKey]) ? [...v[linksKey]] : [];
                    imgs.splice(idx, 1);
                    lnks.splice(idx, 1);
                    return { ...v, [f.name]: imgs, [linksKey]: lnks };
                  });
                };
                const moveAt = (idx: number, dir: -1 | 1) => {
                  setValues((v) => {
                    const imgs = Array.isArray(v[f.name]) ? [...v[f.name]] : [];
                    const lnks = Array.isArray(v[linksKey]) ? [...v[linksKey]] : [];
                    const target = idx + dir;
                    if (target < 0 || target >= imgs.length) return v;
                    [imgs[idx], imgs[target]] = [imgs[target], imgs[idx]];
                    [lnks[idx], lnks[target]] = [lnks[target], lnks[idx]];
                    return { ...v, [f.name]: imgs, [linksKey]: lnks };
                  });
                };
                return (
                  <div className="mt-1 space-y-3">
                    {list.length > 0 && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {list.map((url, idx) => (
                          <div key={url + idx} className="rounded-md border border-border p-3">
                            <div className="relative">
                              <img src={url} alt="" className="h-32 w-full rounded-md object-cover" />
                              <button
                                type="button"
                                onClick={() => removeAt(idx)}
                                className="absolute right-1 top-1 rounded bg-destructive px-2 py-0.5 text-xs font-semibold text-destructive-foreground"
                              >
                                Remover
                              </button>
                              <div className="absolute left-1 top-1 flex items-center gap-1">
                                <span className="rounded bg-black/60 px-1.5 py-0.5 text-xs text-white">
                                  {idx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => moveAt(idx, -1)}
                                  disabled={idx === 0}
                                  title="Mover para a esquerda"
                                  className="rounded bg-black/60 p-0.5 text-white hover:bg-black/80 disabled:opacity-30"
                                >
                                  <ChevronLeft className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveAt(idx, 1)}
                                  disabled={idx === list.length - 1}
                                  title="Mover para a direita"
                                  className="rounded bg-black/60 p-0.5 text-white hover:bg-black/80 disabled:opacity-30"
                                >
                                  <ChevronRight className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                            <label className="mt-2 block text-xs font-medium text-muted-foreground">Link ao clicar (opcional)</label>
                            <input
                              type="text"
                              placeholder="https://... ou /pagina-interna"
                              value={links[idx] ?? ""}
                              onChange={(e) => updateLink(idx, e.target.value)}
                              className="mt-1 w-full rounded-md border border-border bg-background px-2 py-1 text-sm"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">{list.length} / {max} imagens</p>
                    {list.length < max && (
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-surface">
                        <Upload className="h-4 w-4" /> Adicionar imagem
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => e.target.files?.[0] && handleAddImageToList(f.name, e.target.files[0], max)}
                        />
                      </label>
                    )}
                  </div>
                );
              })()}
              {f.type === "number" && (
                <div>
                  <input
                    type="number"
                    min={f.min ?? 0}
                    value={values[f.name] ?? ""}
                    onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value === "" ? "" : Number(e.target.value) }))}
                    className="mt-1 w-40 rounded-md border border-border bg-background px-3 py-2"
                  />
                  {f.help && <p className="mt-1 text-xs text-muted-foreground">{f.help}</p>}
                </div>
              )}
              {f.type === "causes_list" && (() => {
                const list: Array<{ icon: string; title: string; desc: string; img?: string }> =
                  Array.isArray(values[f.name]) ? values[f.name] : [];
                const max = f.max ?? 12;
                const update = (idx: number, patch: Partial<{ icon: string; title: string; desc: string; img: string }>) => {
                  setValues((v) => {
                    const arr = Array.isArray(v[f.name]) ? [...v[f.name]] : [];
                    arr[idx] = { ...arr[idx], ...patch };
                    return { ...v, [f.name]: arr };
                  });
                };
                const move = (idx: number, dir: -1 | 1) => {
                  setValues((v) => {
                    const arr = Array.isArray(v[f.name]) ? [...v[f.name]] : [];
                    const j = idx + dir;
                    if (j < 0 || j >= arr.length) return v;
                    [arr[idx], arr[j]] = [arr[j], arr[idx]];
                    return { ...v, [f.name]: arr };
                  });
                };
                const remove = (idx: number) => {
                  setValues((v) => {
                    const arr = Array.isArray(v[f.name]) ? [...v[f.name]] : [];
                    arr.splice(idx, 1);
                    return { ...v, [f.name]: arr };
                  });
                };
                const add = () => {
                  setValues((v) => {
                    const arr = Array.isArray(v[f.name]) ? [...v[f.name]] : [];
                    if (arr.length >= max) return v;
                    arr.push({ icon: "Heart", title: "Nova causa", desc: "" });
                    return { ...v, [f.name]: arr };
                  });
                };
                return (
                  <div className="mt-1 space-y-3">
                    {list.map((c, idx) => (
                      <div key={idx} className="rounded-md border border-border p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-muted-foreground">#{idx + 1}</span>
                          <div className="flex gap-1">
                            <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="rounded border px-2 py-0.5 text-xs disabled:opacity-40">↑</button>
                            <button type="button" onClick={() => move(idx, 1)} disabled={idx === list.length - 1} className="rounded border px-2 py-0.5 text-xs disabled:opacity-40">↓</button>
                            <button type="button" onClick={() => remove(idx)} className="rounded bg-destructive px-2 py-0.5 text-xs font-semibold text-destructive-foreground">Remover</button>
                          </div>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-[160px_1fr]">
                          <div>
                            <label className="text-xs font-medium text-muted-foreground">Ícone</label>
                            <select
                              value={c.icon ?? "Heart"}
                              onChange={(e) => update(idx, { icon: e.target.value })}
                              className="mt-1 w-full rounded-md border border-border bg-background px-2 py-1 text-sm"
                            >
                              {CAUSE_ICON_OPTIONS.map((k) => <option key={k} value={k}>{k}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-medium text-muted-foreground">Título</label>
                            <input
                              type="text"
                              value={c.title ?? ""}
                              onChange={(e) => update(idx, { title: e.target.value })}
                              className="mt-1 w-full rounded-md border border-border bg-background px-2 py-1 text-sm"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-medium text-muted-foreground">Descrição</label>
                          <textarea
                            rows={2}
                            value={c.desc ?? ""}
                            onChange={(e) => update(idx, { desc: e.target.value })}
                            className="mt-1 w-full rounded-md border border-border bg-background px-2 py-1 text-sm"
                          />
                          <BreakHint />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-muted-foreground">Imagem (opcional)</label>
                          <div className="mt-1 flex items-center gap-3">
                            {c.img && <img src={c.img} alt="" className="h-16 w-24 rounded object-cover" />}
                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-2 py-1 text-xs hover:bg-surface">
                              <Upload className="h-3 w-3" /> Enviar
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  setSaving(true);
                                  try {
                                    const url = await uploadContentImage(file);
                                    update(idx, { img: url });
                                  } catch (err: any) {
                                    setMsg("Erro upload: " + err.message);
                                  } finally {
                                    setSaving(false);
                                  }
                                }}
                              />
                            </label>
                            {c.img && (
                              <button type="button" onClick={() => update(idx, { img: "" })} className="text-xs text-destructive hover:underline">Remover imagem</button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground">{list.length} / {max} causas</p>
                      {list.length < max && (
                        <button type="button" onClick={add} className="rounded-md border px-3 py-1 text-sm hover:bg-surface">+ Adicionar causa</button>
                      )}
                    </div>
                    {f.help && <p className="text-xs text-muted-foreground">{f.help}</p>}
                  </div>
                );
              })()}
            </div>
          ))}

          <div className="flex items-center gap-3 pt-4">
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-md bg-primary px-5 py-2 font-semibold text-primary-foreground disabled:opacity-60"
            >
              {saving ? "Salvando..." : "Salvar alterações"}
            </button>
            {msg && <span className="text-sm text-muted-foreground">{msg}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
