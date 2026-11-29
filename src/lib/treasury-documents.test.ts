import { test } from "node:test";
import { deepStrictEqual } from "node:assert";
import { TREASURY_DOCUMENTS } from "./treasury-documents";

test("tesouraria disponibiliza somente os dois anos solicitados, em ordem", () => {
  deepStrictEqual(TREASURY_DOCUMENTS.map(({ year, path, category }) => ({ year, path, category })), [
    { year: "2026-2027", path: "tesouraria/al-2026-2027", category: "tesouraria-al-2026-2027" },
    { year: "2027-2028", path: "tesouraria/al-2027-2028", category: "tesouraria-al-2027-2028" },
  ]);
});