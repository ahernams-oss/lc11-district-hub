import { test } from "node:test";
import { strict as assert } from "node:assert";
import { validateNewsPhotos } from "./news-gallery";

test("permite até 10 fotos e rejeita a décima primeira", () => {
  assert.doesNotThrow(() => validateNewsPhotos(Array.from({ length: 10 }, (_, i) => `foto-${i}`)));
  assert.throws(() => validateNewsPhotos(Array.from({ length: 11 }, (_, i) => `foto-${i}`)), /até 10 fotos/);
});