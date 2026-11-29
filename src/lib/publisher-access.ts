export const PUBLISHER_SECTIONS = ["documentos", "eventos", "noticias"] as const;

export function publisherOnly(roles: readonly string[]) {
  return roles.includes("publicador") && !roles.some((role) => ["admin", "avancado", "intermediario", "basico"].includes(role));
}

export function publisherCanAccess(pathname: string) {
  if (pathname === "/admin" || pathname === "/admin/") return true;
  // Category administration and audit information are outside publication.
  if (pathname === "/admin/documentos/categorias" || pathname === "/admin/documentos/auditoria") return false;
  return PUBLISHER_SECTIONS.some((section) => pathname === `/admin/${section}` || pathname.startsWith(`/admin/${section}/`));
}

export function publisherCanUpload(folder: string) {
  return folder === "news" || folder === "events";
}