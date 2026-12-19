export const MAX_REVISTA_PDF_BYTES = 25 * 1024 * 1024;
export function validateRevistaPdf(file: Pick<File, 'name' | 'type' | 'size'>) {
  if (!/\.pdf$/i.test(file.name) || file.type !== 'application/pdf') throw new Error('Selecione um arquivo PDF.');
  if (file.size === 0 || file.size > MAX_REVISTA_PDF_BYTES) throw new Error('O PDF deve ter até 25 MB e não pode estar vazio.');
}
export function isRevistaPdfPath(path: string) {
  return path.length <= 500 && /^revistas\/[a-zA-Z0-9_-]+\.pdf$/.test(path);
}
