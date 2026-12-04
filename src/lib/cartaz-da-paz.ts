import { CARTAZ_DA_PAZ_KEY } from "@/lib/midias";

export type CartazImage = { url: string; title?: string; author?: string; club?: string; year?: string };
export type CartazContent = { intro?: string; images: CartazImage[] };

export const CARTAZ_DEFAULTS: CartazContent = { intro: "", images: [] };
export { CARTAZ_DA_PAZ_KEY };

export async function uploadCartazImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Envie apenas arquivos de imagem.");
  if (file.size > 10 * 1024 * 1024) throw new Error(`${file.name}: máximo 10 MB.`);
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Não foi possível ler o arquivo"));
    r.readAsDataURL(file);
  });
  const { uploadSiteImage } = await import("@/lib/uploads.functions");
  const res = await uploadSiteImage({ data: { file: dataUrl, filename: file.name || "cartaz.jpg", folder: "cartaz-da-paz" } });
  return res.url;
}
