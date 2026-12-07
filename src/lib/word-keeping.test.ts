import { strictEqual } from "node:assert";
import { test } from "node:test";
import { shouldKeepWordTogether } from "./word-keeping";

test("mantém a palavra hifenizada inteira para não quebrar depois do hífen", () => {
  strictEqual(shouldKeepWordTogether("Ex-Governadores"), true);
});

test("não interfere em palavras sem hífen", () => {
  strictEqual(shouldKeepWordTogether("Galeria"), false);
  strictEqual(shouldKeepWordTogether("Governadores"), false);
});

test("não quebra anos escritos com hífen", () => {
  strictEqual(shouldKeepWordTogether("2026-2027"), true);
});

test("deixa tokens muito longos quebrarem normalmente", () => {
  strictEqual(shouldKeepWordTogether("anti-inflacionariamente-2026"), false);
});

test("ignora espaços e texto vazio", () => {
  strictEqual(shouldKeepWordTogether(" "), false);
  strictEqual(shouldKeepWordTogether(""), false);
});
