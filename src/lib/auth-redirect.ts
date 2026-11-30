const STORAGE_KEY = "auth_next";

/**
 * Accepts only a same-origin relative path ("/", "/admin", "/documentos?x=1").
 * Anything absolute, protocol-relative or with a scheme is rejected so an
 * attacker cannot send a signed-in user to another site.
 */
export function sanitizeNextPath(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/")) return null;
  if (trimmed.startsWith("//")) return null;
  if (trimmed.includes("\\")) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return null;
  try {
    const url = new URL(trimmed, "https://app.local");
    if (url.origin !== "https://app.local") return null;
    const path = `${url.pathname}${url.search}${url.hash}`;
    return path === "" ? null : path;
  } catch {
    return null;
  }
}

export function rememberAuthNext(path: string) {
  try {
    const safe = sanitizeNextPath(path);
    if (safe) sessionStorage.setItem(STORAGE_KEY, safe);
  } catch {
    // Storage unavailable (private mode): the callback falls back to the site home.
  }
}

export function takeAuthNext(): string | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) sessionStorage.removeItem(STORAGE_KEY);
    return sanitizeNextPath(raw);
  } catch {
    return null;
  }
}

export const AUTH_CALLBACK_PATH = "/auth-callback";
