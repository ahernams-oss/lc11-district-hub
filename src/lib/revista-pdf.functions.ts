import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { validateRevistaPdf, isRevistaPdfPath } from './revista-pdf';

export const uploadRevistaPdf = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => {
    if (!(input instanceof FormData)) throw new Error('Arquivo inválido.');
    const file = input.get('file');
    if (!(file instanceof File)) throw new Error('Selecione o PDF da revista.');
    validateRevistaPdf(file);
    return input;
  })
  .handler(async ({ data, context }) => {
    const { data: allowed, error: accessError } = await context.supabase.rpc('can_edit_content', { _user_id: context.userId });
    if (accessError || !allowed) throw new Error('Sua conta não pode editar publicações.');
    const file = data.get('file') as File;
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (new TextDecoder().decode(bytes.slice(0, 5)) !== '%PDF-') throw new Error('O arquivo não é um PDF válido.');
    const path = `revistas/${crypto.randomUUID()}.pdf`;
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { error } = await supabaseAdmin.storage.from('site-images').upload(path, bytes, { contentType: 'application/pdf', upsert: false });
    if (error) throw new Error('Não foi possível enviar o PDF. Tente novamente.');
    return { path };
  });

export const getRevistaPdfDownload = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data }) => {
    const { getRequest } = await import('@tanstack/react-start/server');
    const { createClient } = await import('@supabase/supabase-js');
    const url = process.env['SUPABASE_URL']!;
    const key = process.env['SUPABASE_PUBLISHABLE_KEY']!;
    const authorization = getRequest().headers.get('authorization');
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith('sb_')) headers.delete('Authorization');
        if (authorization?.startsWith('Bearer ')) headers.set('Authorization', authorization);
        headers.set('apikey', key);
        return fetch(input, { ...init, headers });
      } },
    });
    // RLS permits visitors only published rows and editors their drafts.
    const { data: page, error } = await client.from('site_pages').select('pdf_path,title').eq('id', data.id).maybeSingle();
    if (error || !page?.pdf_path || !isRevistaPdfPath(page.pdf_path)) throw new Error('PDF indisponível ou acesso negado.');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const filename = `${page.title.replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 120) || 'revista'}.pdf`;
    const { data: signed, error: signError } = await supabaseAdmin.storage.from('site-images').createSignedUrl(page.pdf_path, 60, { download: filename });
    if (signError || !signed?.signedUrl) throw new Error('Não foi possível preparar o download.');
    return { url: signed.signedUrl };
  });
