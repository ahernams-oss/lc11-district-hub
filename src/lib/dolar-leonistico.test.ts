import { test } from "node:test";
import assert from "node:assert/strict";
import { brazilRate, latestPdfLink } from "./dolar-leonistico";

test("lê o PDF mais recente da lista", () => {
  const md = "texto\n- [Dezembro de 2026](https://cdn2.webdamdb.com/md_a.jpg.pdf?v=1)\n- [Novembro de 2026](https://cdn2.webdamdb.com/md_b.jpg.pdf?v=1)";
  assert.deepEqual(latestPdfLink(md), { periodo: "Dezembro de 2026", url: "https://cdn2.webdamdb.com/md_a.jpg.pdf?v=1" });
});

test("extrai a taxa do Brasil da tabela", () => {
  const md = "| Belgium | Euro (EUR) | 0.912666 |\n| Brazil | Brazilian Reals (BRL) | 5.590002 |\n| Chile | Chilean Peso (CLP) | 1,035.621110 |";
  assert.equal(brazilRate(md), 5.590002);
  assert.equal(brazilRate("Brazil Brazilian Reals (BRL) 5.590002"), 5.590002);
  assert.equal(brazilRate("| Chile | Chilean Peso (CLP) | 1,035.62 |"), null);
});
