import assert from "node:assert/strict";
import test from "node:test";
import { formatDocumentDate, isValidDocumentDate, parseDocumentDate } from "./document-date";

test("exige uma data real no formato usado pelo cadastro", () => {
  assert.equal(isValidDocumentDate("2026-12-14"), true);
  assert.equal(isValidDocumentDate("2026-02-30"), false);
  assert.equal(isValidDocumentDate("14/12/2026"), false);
  assert.equal(isValidDocumentDate(""), false);
});

test("exibe a data do documento sem alterar o dia por fuso horário", () => {
  assert.equal(formatDocumentDate("2026-12-14"), "14/12/2026");
  assert.equal(formatDocumentDate(null), "");
  assert.deepEqual(parseDocumentDate("2026-12-14"), new Date(2026, 11, 14));
});
