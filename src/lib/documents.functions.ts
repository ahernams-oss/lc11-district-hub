import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { storagePathFromUrl, DOCUMENT_PREVIEW_TTL_SECONDS } from "@/lib/document-storage";

// Stored links expire quickly; downloads request a fresh short-lived link via getDocumentDownloadUrl.
const STORED_LINK_TTL = 60 * 60;
const DOWNLOAD_LINK_TTL = 60;

const ALLOWED_MIME = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "text/plain",
];

export const uploadDocumentFile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({ file: z.string().min(1).max(36_000_000), filename: z.string().min(1).max(200) }),
  )
  .handler(async ({ data, context }) => {
    const { data: canPublish, error: accessError } = await context.supabase.rpc("can_publish_content", { _user_id: context.userId });
    if (accessError || !canPublish) throw new Error("Acesso negado: seu perfil não permite publicar documentos.");
    const match = data.file.match(/^data:([\w/\-+.]+);base64,(.+)$/);
    if (!match?.[1] || !match[2]) throw new Error("Formato base64 inválido");
    const mime = match[1];
    const buffer = Buffer.from(match[2], "base64");
    if (buffer.length > 25 * 1024 * 1024) throw new Error("Arquivo muito grande (máximo 25 MB).");

    if (!ALLOWED_MIME.includes(mime)) {
      throw new Error(
        "Tipo de arquivo não permitido. Use PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, imagens ou TXT.",
      );
    }

    const safe = data.filename.replace(/[^\w.\-]+/g, "_");
    const path = `documentos/${Date.now()}-${safe}`;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.storage
      .from("site-images")
      .upload(path, buffer, { contentType: mime, upsert: false });
    if (error) throw new Error(error.message);

    const { data: signed, error: signErr } = await supabaseAdmin.storage
      .from("site-images")
      .createSignedUrl(path, STORED_LINK_TTL);
    if (signErr || !signed?.signedUrl) {
      throw new Error("Falha ao obter URL do arquivo");
    }
    return { url: signed.signedUrl };
  });

/** Includes uploaded files not yet saved; the same publication scope as uploads applies. */
export const getDocumentPreviewUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ fileUrl: z.string().url().max(10000) }))
  .handler(async ({ data, context }) => {
    const { data: canPublish, error: accessError } = await context.supabase.rpc("can_publish_content", { _user_id: context.userId });
    if (accessError || !canPublish) throw new Error("Acesso negado: seu perfil não permite visualizar documentos no painel.");
    const origin = new URL(data.fileUrl).origin;
    const allowedOrigins = [process.env["SUPABASE_URL"], process.env["VITE_SUPABASE_URL"]]
      .filter((url): url is string => Boolean(url))
      .map((url) => new URL(url).origin);
    const path = storagePathFromUrl(data.fileUrl);
    if (!allowedOrigins.includes(origin) || !path?.startsWith("documentos/")) {
      throw new Error("Arquivo de documento inválido.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signed, error } = await supabaseAdmin.storage
      .from("site-images")
      .createSignedUrl(path, DOCUMENT_PREVIEW_TTL_SECONDS);
    if (error || !signed?.signedUrl) throw new Error("Não foi possível preparar a visualização do arquivo.");
    return { url: signed.signedUrl };
  });

/** Fresh short-lived download link, checked against the caller's document access (RLS). */
export const getDocumentDownloadUrl = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data }) => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const { createClient } = await import("@supabase/supabase-js");
    const auth = getRequest()?.headers.get("authorization") ?? "";
    const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL!;
    const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY!;
    const client = createClient(url, key, {
      global: auth.startsWith("Bearer ") ? { headers: { Authorization: auth } } : {},
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: doc } = await client.from("documents").select("file_url").eq("id", data.id).maybeSingle();
    const path = doc?.file_url ? storagePathFromUrl(doc.file_url) : null;
    if (!path) throw new Error("Documento indisponível ou acesso negado.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const name = path.split("/").pop()?.replace(/^\d+-/, "") || "documento";
    const { data: signed, error } = await supabaseAdmin.storage
      .from("site-images")
      .createSignedUrl(path, DOWNLOAD_LINK_TTL, { download: name });
    if (error || !signed?.signedUrl) throw new Error("Falha ao preparar o download.");
    return { url: signed.signedUrl };
  });
