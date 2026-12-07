import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { normalizeBreaks } from "./BreakableText";

describe("public text line normalization", () => {
  it("preserves paragraphs and consecutive blank lines", () => {
    const text = "Primeiro parágrafo\n\nSegundo parágrafo\n\n\nTerceiro";
    assert.equal(normalizeBreaks(text), text);
  });

  it("preserves indentation and spaces within original lines", () => {
    assert.equal(normalizeBreaks("  Nome    completo\n\tTexto"), "  Nome    completo\n\tTexto");
  });

  it("converts CMS markers without swallowing adjacent blank lines or bold", () => {
    assert.equal(normalizeBreaks("**Nome**\n\n // \n\nTexto"), "**Nome**\n\n\n\n\nTexto");
  });

  it("normalizes pasted Windows line endings and preserves HTTPS URLs", () => {
    assert.equal(normalizeBreaks("Nome\r\n\r\nhttps://lionslc11.org.br/"), "Nome\n\nhttps://lionslc11.org.br/");
  });
});