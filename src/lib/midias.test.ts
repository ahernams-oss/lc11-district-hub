import { strictEqual } from "node:assert";
import { test } from "node:test";
import { MIDIAS_CONTENT_PAGES, MIDIAS_SUBMENU } from "./midias";

test("o menu Mídias aponta para os quatro destinos solicitados", () => {
  strictEqual(
    MIDIAS_SUBMENU.map((item) => item.to).join("|"),
    "/noticias|/midias/revista-lion|/midias/publicacoes-das-assessorias|/midias/informe-marketing|/midias/cartaz-da-paz",
  );
});

test("cada nova página editável usa o mesmo endereço do submenu", () => {
  strictEqual(
    MIDIAS_CONTENT_PAGES.map((page) => page.path).join("|"),
    MIDIAS_SUBMENU.slice(1, 4).map((item) => item.to).join("|"),
  );
});

test("a página de informes aparece com o nome Informes", () => {
  strictEqual(
    MIDIAS_SUBMENU.find((item) => item.to === "/midias/informe-marketing")?.label,
    "Informes",
  );
  strictEqual(
    MIDIAS_CONTENT_PAGES.find((page) => page.key === "midias-informe-marketing")?.label,
    "Informes",
  );
});

test("cada submenu tem seu próprio destino para publicações", async () => {
  const { midiasPublicationSection } = await import("./midias");
  strictEqual(midiasPublicationSection("midias-revista-lion")?.path, "/midias/revista-lion");
  strictEqual(midiasPublicationSection("midias-publicacoes-assessorias")?.path, "/midias/publicacoes-das-assessorias");
  strictEqual(midiasPublicationSection("midias-informe-marketing")?.path, "/midias/informe-marketing");
  strictEqual(midiasPublicationSection("qualquer-outro-menu"), undefined);
});

test("várias publicações coexistem no mesmo submenu, sem exibir rascunhos ou itens de outro submenu", async () => {
  const { pagesForMenu } = await import("./site-pages");
  const base = { menu_key: "noticias" as const, menu_label: "", description: "", body: "", image_url: "", published: true, parent_key: "/midias/publicacoes-das-assessorias" };
  const rows = [
    { ...base, id: "a", title: "Primeira", slug: "primeira", sort_order: 0 },
    { ...base, id: "b", title: "Segunda", slug: "segunda", sort_order: 1 },
    { ...base, id: "c", title: "Rascunho", slug: "rascunho", sort_order: 2, published: false },
    { ...base, id: "d", title: "Revista", slug: "revista", sort_order: 0, parent_key: "/midias/revista-lion" },
  ];
  strictEqual(pagesForMenu(rows, "noticias", base.parent_key).map((page) => page.id).join(","), "a,b");
});
