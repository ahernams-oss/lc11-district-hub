import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Pencil, Trash2, Save, ArrowUp, ArrowDown, ExternalLink, X, Upload, ListTree, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { uploadContentImage } from "@/lib/leaders";
import { PAGE_MENUS, pageSlug, placePageAtPosition, samePageGroup, parentOptions, pageMenuPath, filterSitePages, type SitePage, type PageMenu } from "@/lib/site-pages";

import { useServerFn } from "@tanstack/react-start";
import { uploadRevistaPdf } from "@/lib/revista-pdf.functions";
import { validateRevistaPdf } from "@/lib/revista-pdf";
import { RevistaPdfDownloadButton } from "./RevistaPdfDownloadButton";

type Draft = Omit<SitePage, "id"> & { id?: string };
const emptyPage = (): Draft => ({ title: "", slug: "", menu_key: "inicio", menu_label: "", description: "", body: "", image_url: "", pdf_path: null, sort_order: 0, published: false, parent_key: null });
const fieldClass = "mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm";

export function SubpagesAdmin({ section }: { section?: { label: string; path: string } }) {
  const { canEditContent } = useAuth();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState(section ? "noticias" : "");
  const [parentFilter, setParentFilter] = useState(section?.path ?? "");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const query = useQuery({ queryKey: ["site-pages", "admin"], queryFn: async () => {
    const pages: SitePage[] = [];
    for (;;) {
      const { data, error } = await supabase.from("site_pages").select("*")
        .order("sort_order").order("title").order("id").range(pages.length, pages.length + 199);
      if (error) throw error;
      if (!data?.length) break;
      pages.push(...data as SitePage[]);
    }
    return pages;
  } });
  const uploadPdf = useServerFn(uploadRevistaPdf);
  const pdfMutation = useMutation({ mutationFn: uploadPdf,
    onSuccess: ({ path }) => { patch({ pdf_path: path }); setMessage("PDF anexado. Salve a publicação para confirmar."); },
    onError: (error) => setMessage(error instanceof Error ? error.message : "Não foi possível enviar o PDF. Confira o arquivo e tente novamente."),
  });
  const pages = query.data ?? [];
  function patch(values: Partial<Draft>) { setDraft((current) => current ? { ...current, ...values } : current); }
  async function perform(work: () => Promise<void>) {
    setBusy(true); setMessage("");
    try { await work(); await queryClient.invalidateQueries({ queryKey: ["site-pages"] }); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Não foi possível salvar."); }
    finally { setBusy(false); }
  }
  async function save() {
    if (!draft || pdfMutation.isPending) return;
    const { id, ...values } = draft;
    if (!values.title.trim() || !values.slug.match(/^[a-z0-9]+(-[a-z0-9]+)*$/)) {
      setMessage("Preencha o título e um endereço válido (letras minúsculas, números e hífens)."); return;
    }
    const previousPage = id ? pages.find((page) => page.id === id) : undefined;
    await perform(async () => {
      const payload = { ...values, title: values.title.trim(), menu_label: values.menu_label.trim() || values.title.trim(), updated_at: new Date().toISOString() };
      const result = id ? await supabase.from("site_pages").update(payload).eq("id", id).select("*").single()
        : await supabase.from("site_pages").insert(payload).select("*").single();
      if (result.error) throw new Error(result.error.code === "23505" ? "Já existe uma página com esse endereço." : result.error.message);
      const savedPage = result.data as SitePage;
      const ordered = placePageAtPosition(pages, savedPage, values.sort_order + 1);
      for (const item of ordered) await updatePage(item, { sort_order: item.sort_order });
      if (previousPage && !samePageGroup(previousPage, savedPage)) {
        const oldMenuPages = pages
          .filter((page) => samePageGroup(page, previousPage) && page.id !== savedPage.id)
          .sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title));
        for (const [sort_order, item] of oldMenuPages.entries()) await updatePage(item, { sort_order });
      }
      setDraft(null); setMessage(`Página salva na posição ${ordered.findIndex((item) => item.id === savedPage.id) + 1} do submenu.`);
    });
  }
  async function updatePage(page: SitePage, values: Partial<SitePage>) {
    const { error, data } = await supabase.from("site_pages").update({ ...values, updated_at: new Date().toISOString() }).eq("id", page.id).select("id").single();
    if (error || !data) throw new Error(error?.message || "Não foi possível atualizar a página.");
  }
  async function move(page: SitePage, direction: -1 | 1) {
    const siblings = pages.filter((item) => samePageGroup(item, page));
    const index = siblings.findIndex((item) => item.id === page.id);
    const other = siblings[index + direction];
    if (!other) return;
    [siblings[index], siblings[index + direction]] = [other, page];
    await perform(async () => {
      for (const [order, item] of siblings.entries()) await updatePage(item, { sort_order: order });
    });
  }
  return <div>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="font-display text-2xl font-bold">{section ? `${section.label} — Publicações` : "Subpáginas dos Menus"}</h1>
      <Button disabled={!canEditContent || busy} onClick={() => { setMessage(""); const menu = (filter || 'inicio') as PageMenu;
        const parent = parentFilter && parentFilter !== '__root' ? parentFilter : null;
        setDraft({ ...emptyPage(), menu_key: menu, parent_key: parent, sort_order: pages.filter((page) => samePageGroup(page, { menu_key: menu, parent_key: parent })).length }); }}><Plus />{section ? "Nova publicação" : "Nova subpágina"}</Button>
    </div>
    {message && <p role="status" className="mt-4 rounded-md border border-border p-3 text-sm">{message}</p>}
    {!canEditContent && <p className="mt-4 text-muted-foreground">Sua conta não tem permissão para editar conteúdo.</p>}
    {draft && <form onSubmit={(event) => { event.preventDefault(); void save(); }} className="mt-6 space-y-5 border-y border-border py-6">
      <div className="flex items-center justify-between"><h2 className="font-display text-xl font-bold">{draft.id ? (section ? "Editar publicação" : "Editar subpágina") : (section ? "Nova publicação" : "Nova subpágina")}</h2><Button type="button" variant="ghost" size="icon" title="Fechar edição" disabled={busy || pdfMutation.isPending} onClick={() => setDraft(null)}><X /></Button></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Título<input required className={fieldClass} value={draft.title} onChange={(event) => patch({ title: event.target.value, ...(!draft.id && draft.slug === pageSlug(draft.title) ? { slug: pageSlug(event.target.value) } : {}) })} /></label>
        {!section && <label className="text-sm font-medium">Menu principal<select aria-label="Menu principal" className={fieldClass} value={draft.menu_key} onChange={(event) => {
          const menuKey = event.target.value as PageMenu;
          const siblingCount = pages.filter((page) => page.menu_key === menuKey && !page.parent_key && page.id !== draft.id).length;
          patch({ menu_key: menuKey, parent_key: null, sort_order: Math.min(draft.sort_order, siblingCount) });
        }}>{Object.entries(PAGE_MENUS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>}
        {!section && <label className="text-sm font-medium">Submenu superior<select aria-label="Submenu superior" className={fieldClass} value={draft.parent_key ?? ''} onChange={(event) => {
          const parent = event.target.value || null;
          const count = pages.filter((page) => samePageGroup(page, { menu_key: draft.menu_key, parent_key: parent }) && page.id !== draft.id).length;
          patch({ parent_key: parent, sort_order: Math.min(draft.sort_order, count) });
        }}><option value="">Diretamente no menu principal</option>{parentOptions(pages, draft.menu_key, draft.id).map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}</select></label>}
        {!section && <label className="text-sm font-medium">Nome no menu<input className={fieldClass} value={draft.menu_label} placeholder={draft.title} onChange={(event) => patch({ menu_label: event.target.value })} /></label>}
        <label className="text-sm font-medium">Posição no submenu<input aria-label="Posição no submenu" required type="number" min={1} max={pages.filter((page) => samePageGroup(page, draft) && page.id !== draft.id).length + 1} className={fieldClass} value={draft.sort_order + 1} onChange={(event) => patch({ sort_order: Number(event.target.value) - 1 })} /><span className="mt-1 block text-xs text-muted-foreground">1 é o primeiro item. Os demais serão reorganizados automaticamente.</span></label>
        <label className="text-sm font-medium">Endereço da página<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" className={fieldClass} value={draft.slug} onChange={(event) => patch({ slug: event.target.value })} /><span className="mt-1 block text-xs text-muted-foreground">/paginas/{draft.slug}</span></label>
      </div>
      <label className="block text-sm font-medium">Descrição<textarea aria-label="Descrição" className={fieldClass} rows={2} value={draft.description} onChange={(event) => patch({ description: event.target.value })} /></label>
      <label className="block text-sm font-medium">Conteúdo<textarea aria-label="Conteúdo" className={fieldClass} rows={12} value={draft.body} onChange={(event) => patch({ body: event.target.value })} /></label>
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input px-3 py-2 text-sm"><Upload className="h-4 w-4" />Imagem<input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(event) => {
          const file = event.target.files?.[0]; if (!file) return;
          void perform(async () => { patch({ image_url: await uploadContentImage(file) }); });
        }} /></label>
        {draft.image_url && <><img src={draft.image_url} alt="Imagem da subpágina" className="h-20 w-32 rounded-md object-contain" /><Button type="button" variant="ghost" size="icon" title="Remover imagem" onClick={() => patch({ image_url: "" })}><Trash2 /></Button></>}
      </div>
      {(section?.path === "/midias/revista-lion" || draft.pdf_path) && <div className="space-y-3 rounded-md border border-border p-4">
        <h3 className="font-semibold">PDF da revista</h3>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input px-3 py-2 text-sm"><Upload className="h-4 w-4" />{pdfMutation.isPending ? "Enviando PDF..." : draft.pdf_path ? "Substituir PDF" : "Anexar PDF"}<input aria-label="PDF da revista" type="file" accept="application/pdf,.pdf" className="sr-only" disabled={busy || pdfMutation.isPending} onChange={(event) => {
          const file = event.target.files?.[0]; event.target.value = ""; if (!file) return;
          try { validateRevistaPdf(file); const data = new FormData(); data.set("file", file); setMessage(""); pdfMutation.mutate({ data }); }
          catch (error) { setMessage(error instanceof Error ? error.message : "Arquivo inválido."); }
        }} /></label>
        <p className="text-xs text-muted-foreground">Um arquivo PDF de até 25 MB, além da imagem. Disponível no site quando a publicação estiver publicada.</p>
        {draft.pdf_path && <div className="flex flex-wrap items-center gap-3"><p className="text-sm">PDF anexado</p>{draft.id && pages.find((page) => page.id === draft.id)?.pdf_path === draft.pdf_path && <RevistaPdfDownloadButton id={draft.id} />}<Button type="button" variant="outline" disabled={busy || pdfMutation.isPending} onClick={() => patch({ pdf_path: null })}>Remover PDF</Button></div>}
      </div>}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.published} onChange={(event) => patch({ published: event.target.checked })} />Publicada</label>
      <div className="flex gap-3"><Button type="submit" disabled={busy || pdfMutation.isPending || !canEditContent}><Save />{busy ? "Salvando..." : section ? "Salvar publicação" : "Salvar página"}</Button><Button type="button" variant="outline" disabled={busy || pdfMutation.isPending} onClick={() => setDraft(null)}>Cancelar</Button></div>
    </form>}
    <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {!section && <label className="text-sm">Filtrar por menu<select aria-label="Filtrar por menu" className={fieldClass} value={filter} onChange={(event) => { setFilter(event.target.value); setParentFilter(''); }}><option value="">Todos os menus</option>{Object.entries(PAGE_MENUS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>}
      {!section && <label className="text-sm">Filtrar por submenu<select aria-label="Filtrar por submenu" className={fieldClass} value={parentFilter} onChange={(event) => setParentFilter(event.target.value)}><option value="">Todos os submenus</option><option value="__root">Diretamente no menu principal</option>{Object.keys(PAGE_MENUS).filter((key) => !filter || key === filter).map((key) => <optgroup key={key} label={PAGE_MENUS[key as PageMenu]}>{parentOptions(pages, key as PageMenu).map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}</optgroup>)}</select></label>}
      <label className="text-sm">Status<select aria-label="Filtrar por status" className={fieldClass} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">Todos os status</option><option value="published">Publicadas</option><option value="draft">Rascunhos</option></select></label>
      <label className="text-sm">Buscar subpágina<div className="relative"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><input aria-label="Buscar subpágina" className={`${fieldClass} pl-9`} value={search} onChange={(event) => setSearch(event.target.value)} /></div></label>
    </div>
    {!query.isLoading && !query.error && (section ? pages.some((page) => page.menu_key === "noticias" && page.parent_key === section.path) : pages.length > 0) && filterSitePages(pages, filter, parentFilter, statusFilter, search).length === 0 && <p className="mt-6 text-muted-foreground">Nenhuma subpágina encontrada para estes filtros.</p>}
    {query.isLoading && <p className="mt-6 text-muted-foreground">Carregando...</p>}
    {query.error && <p role="alert" className="mt-6 text-destructive">Não foi possível carregar as subpáginas.</p>}
    {!query.isLoading && !query.error && (section ? pages.filter((page) => page.menu_key === "noticias" && page.parent_key === section.path).length === 0 : pages.length === 0) && <p className="mt-8 text-muted-foreground">{section ? "Nenhuma publicação cadastrada. Clique em Nova publicação para começar." : "Nenhuma subpágina cadastrada."}</p>}
    <div className="mt-6 divide-y divide-border">
      {filterSitePages(pages, filter, parentFilter, statusFilter, search).map((page) => <div key={page.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="min-w-0"><h2 className="break-words font-semibold"><span className="mr-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary/10 px-1.5 text-xs text-primary">{pages.filter((item) => samePageGroup(item, page)).findIndex((item) => item.id === page.id) + 1}º</span>{page.title}</h2><p className="text-sm text-muted-foreground">{pageMenuPath(pages, page)} · /paginas/{page.slug}</p></div>
        <div className="flex flex-wrap items-center gap-1">
          <Button variant="outline" size="sm" disabled={busy || !canEditContent} onClick={() => void perform(() => updatePage(page, { published: !page.published }))}>{page.published ? "Publicada" : "Rascunho"}</Button>
          {page.published && <Button asChild variant="ghost" size="icon" title="Abrir página"><Link to="/paginas/$slug" params={{ slug: page.slug }} target="_blank"><ExternalLink /></Link></Button>}
          <Button variant="ghost" size="icon" title="Mover para cima" disabled={busy || !canEditContent || pages.filter((p) => samePageGroup(p, page))[0]?.id === page.id} onClick={() => void move(page, -1)}><ArrowUp /></Button>
          <Button variant="ghost" size="icon" title="Mover para baixo" disabled={busy || !canEditContent || pages.filter((p) => samePageGroup(p, page)).at(-1)?.id === page.id} onClick={() => void move(page, 1)}><ArrowDown /></Button>
          {!section && <Button variant="ghost" size="icon" title="Criar submenu interno" disabled={busy || !canEditContent} onClick={() => { setDraft({ ...emptyPage(), menu_key: page.menu_key, parent_key: `page:${page.id}`, sort_order: pages.filter((item) => item.parent_key === `page:${page.id}`).length }); setMessage(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><ListTree /></Button>}
          <Button variant="ghost" size="icon" title={section ? "Editar publicação" : "Editar subpágina"} disabled={busy || !canEditContent} onClick={() => { setDraft(page); setMessage(""); window.scrollTo({ top: 0, behavior: "smooth" }); }}><Pencil /></Button>
          <Button variant="ghost" size="icon" title={section ? "Excluir publicação" : "Excluir subpágina"} disabled={busy || !canEditContent} onClick={() => {
            if (pages.some((item) => item.parent_key === `page:${page.id}`)) { setMessage('Mova ou exclua os submenus internos antes de excluir esta página.'); return; }
            if (!window.confirm(`Excluir a subpágina “${page.title}”?`)) return;
            void perform(async () => { const { error } = await supabase.from("site_pages").delete().eq("id", page.id); if (error) throw error; });
          }}><Trash2 className="text-destructive" /></Button>
        </div>
      </div>)}
    </div>
  </div>;
}