export const DOCUMENT_PREVIEW_TTL_SECONDS = 60 * 60;
export const DOCUMENT_PREVIEW_REFRESH_MS = 50 * 60 * 1000;

/** Object identity is independent of the stored signed token's expiry. */
export function storagePathFromUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    const match = parsed.pathname.match(/\/storage\/v1\/object\/(?:sign|public)\/site-images\/(.+)$/);
    return match?.[1] ? decodeURIComponent(match[1]) : null;
  } catch { return null; }
}