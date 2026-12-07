import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

// Evaluate the actual public-view predicate with SQL, including SQL NULL
// semantics, without requiring credentials or modifying production records.
const migration = readFileSync(new URL("../../drizzle/migrations/0013_grandes_leoes_publicacao.sql", import.meta.url), "utf8");
const predicate = migration.match(/WHERE ([\s\S]*?);/)?.[1];
if (!predicate) throw new Error("Missing publication predicate");
function visible(category: string, published: boolean): boolean {
  if (!predicate) throw new Error("Missing publication predicate");
  return execFileSync("python3", ["-c", `
import sqlite3,sys
db=sqlite3.connect(':memory:')
db.execute('CREATE TABLE leaders(category TEXT, published BOOLEAN)')
db.execute('INSERT INTO leaders VALUES (?, ?)', (sys.argv[1], int(sys.argv[2])))
print(db.execute('SELECT count(*) FROM leaders WHERE '+sys.argv[3]).fetchone()[0])
`, category, published ? "1" : "0", predicate], { encoding: "utf8" }).trim() === "1";
}

test("marcado publica o Grande Leão", () => {
  assert.equal(visible("grande_leao", true), true);
});
test("desmarcado retira o Grande Leão das leituras públicas", () => {
  assert.equal(visible("grande_leao", false), false);
});
test("preserva publicados os cadastros existentes", () => {
  assert.match(migration, /ADD COLUMN published boolean NOT NULL DEFAULT true/);
});
test("publicação dos demais grupos permanece inalterada", () => {
  for (const category of ["governador", "ex_governador", "idll", "lions_internacional", "dmlc"]) {
    assert.equal(visible(category, false), true);
  }
});