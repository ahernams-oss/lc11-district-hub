import { test } from "node:test";
import assert from "node:assert/strict";
import { descricaoDoacaoPix } from "./pix-donations";

test("lançamento identifica o destino escolhido", () => {
  assert.equal(descricaoDoacaoPix("LCIF"), "Doação PIX — LCIF");
  assert.equal(descricaoDoacaoPix("LC11"), "Doação PIX — Distrito LC-11");
});
