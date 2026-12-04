import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { publisherCanUpload } from "./publisher-access";

const FIVE_YEARS = 60 * 60 * 24 * 365 * 5;

const ALLOWED = ["image/png", "image/jpeg", "image/jpg", "image/webp", "image/gif", "image/svg+xml"];

export const uploadSiteImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      file: z.string().min(1).max(14_000_000),
      filename: z.string().min(1).max(200),
      folder: z.string().min(1).max(60).default("content"),
    }),
  )
  .handler(async ({ data, context }) => {
    const { data: canEdit, error: editError } = await context.supabase.rpc("can_edit_content", { _user_id: context.userId });
    const { data: canPublish, error: publishError } = await context.supabase.rpc("can_publish_content", { _user_id: context.userId });
    if (editError || publishError || (!canEdit && !(canPublish && publisherCanUpload(data.folder)))) {
      throw new Error("Acesso negado: seu perfil não permite enviar imagens para esta área.");
    }
    const match = data.file.match(/^data:([\w/\-+.]+);base64,(.+)$/);
    if (!match?.[1] || !match[2]) throw new Error("Formato base64 inválido");

    const mime = match[1];
    if (!ALLOWED.includes(mime)) {
      throw new Error("Tipo de arquivo não permitido. Use PNG, JPEG, WEBP ou GIF.");
    }
    const buffer = Buffer.from(match[2], "base64");
    if (buffer.length > 10 * 1024 * 1024) throw new Error("Imagem muito grande (máximo 10 MB).");

    const safeFolder = data.folder.replace(/[^\w-]+/g, "_");
    const safeName = data.filename.replace(/[^\w.\-]+/g, "_");
    const path = `${safeFolder}/${Date.now()}-${safeName}`;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.storage
      .from("site-images")
      .upload(path, buffer, { contentType: mime, upsert: false });
    if (error) throw new Error(error.message);

    const { data: signed, error: signErr } = await supabaseAdmin.storage
      .from("site-images")
      .createSignedUrl(path, FIVE_YEARS);
    if (signErr || !signed?.signedUrl) throw new Error("Falha ao obter URL da imagem");

    return { url: signed.signedUrl };
  });
