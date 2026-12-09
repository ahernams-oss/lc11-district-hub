import { test } from "node:test";
import assert from "node:assert/strict";
import { storagePathFromUrl, DOCUMENT_PREVIEW_TTL_SECONDS, DOCUMENT_PREVIEW_REFRESH_MS } from "./document-storage";

test("recovers the same document path from expired and fresh signed links", () => {
  for (const token of ["expired", "fresh"]) {
    assert.equal(storagePathFromUrl(`https://storage.example/storage/v1/object/sign/site-images/documentos/123-ata%20RGD.pdf?token=${token}`), "documentos/123-ata RGD.pdf");
  }
});
test("supports existing public storage links without accepting external file paths", () => {
  assert.equal(storagePathFromUrl("https://storage.example/storage/v1/object/public/site-images/documentos/ata.pdf"), "documentos/ata.pdf");
  assert.equal(storagePathFromUrl("https://example.org/ata.pdf"), null);
  assert.equal(storagePathFromUrl("https://storage.example/storage/v1/object/sign/another-bucket/ata.pdf"), null);
  assert.equal(storagePathFromUrl("not a URL"), null);
});
test("renews previews before their one-hour link expires", () => {
  assert.equal(DOCUMENT_PREVIEW_TTL_SECONDS, 3600);
  assert.equal(DOCUMENT_PREVIEW_REFRESH_MS, 3000000);
  assert.ok(DOCUMENT_PREVIEW_REFRESH_MS < DOCUMENT_PREVIEW_TTL_SECONDS * 1000);
});