import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateRevistaPdf, MAX_REVISTA_PDF_BYTES, isRevistaPdfPath } from './revista-pdf';
test('revista aceita um PDF de até 25 MB e rejeita outros arquivos', () => {
  assert.doesNotThrow(() => validateRevistaPdf({ name: 'revista.pdf', type: 'application/pdf', size: MAX_REVISTA_PDF_BYTES }));
  assert.throws(() => validateRevistaPdf({ name: 'imagem.png', type: 'image/png', size: 100 }));
  assert.throws(() => validateRevistaPdf({ name: 'revista.pdf', type: 'application/pdf', size: MAX_REVISTA_PDF_BYTES + 1 }));
  assert.throws(() => validateRevistaPdf({ name: 'revista.pdf', type: 'application/pdf', size: 0 }));
});
test('anexos ficam limitados à pasta de revistas', () => {
  assert.equal(isRevistaPdfPath('revistas/abc-123.pdf'), true);
  for (const path of ['documentos/abc.pdf', 'revistas/../abc.pdf', 'https://example.com/a.pdf', 'revistas/abc.png']) assert.equal(isRevistaPdfPath(path), false);
});
