import { test } from "node:test";
import assert from "node:assert/strict";
import { sanitizeNextPath } from "./auth-redirect";

test("aceita caminhos internos do próprio site", () => {
  assert.equal(sanitizeNextPath("/admin"), "/admin");
  assert.equal(sanitizeNextPath("/documentos?cat=atas"), "/documentos?cat=atas");
  assert.equal(sanitizeNextPath("/eventos/12"), "/eventos/12");
  assert.equal(sanitizeNextPath("  /admin  "), "/admin");
});

test("rejeita endereços de outro site", () => {
  assert.equal(sanitizeNextPath("https://evil.example/admin"), null);
  assert.equal(sanitizeNextPath("//evil.example/admin"), null);
  assert.equal(sanitizeNextPath("http://evil.example"), null);
  assert.equal(sanitizeNextPath("javascript:alert(1)"), null);
});

test("rejeita valores vazios ou sem barra inicial", () => {
  assert.equal(sanitizeNextPath(null), null);
  assert.equal(sanitizeNextPath(undefined), null);
  assert.equal(sanitizeNextPath(""), null);
  assert.equal(sanitizeNextPath("admin"), null);
  assert.equal(sanitizeNextPath("/\\evil.example"), null);
});
