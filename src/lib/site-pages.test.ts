import { describe, test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert";
import { pageSlug, pagesForMenu, placePageAtPosition, type SitePage } from "./site-pages";

const page = (values: Partial<SitePage>): SitePage => ({ id: "1", title: "Título", slug: "titulo", menu_key: "inicio", menu_label: "Título", description: "", body: "", image_url: "", sort_order: 0, published: false, ...values });
describe("Subpáginas nos menus principais", () => {
  test("rascunhos não aparecem no menu público", () => {
    deepStrictEqual(pagesForMenu([page({ published: false }), page({ id: "2", published: true })], "inicio").map((p) => p.id), ["2"]);
  });
  test("cada subpágina aparece somente no menu escolhido", () => {
    deepStrictEqual(pagesForMenu([page({ id: "lider", published: true, menu_key: "lideres" }), page({ id: "inicio", published: true })], "lideres").map((p) => p.id), ["lider"]);
  });
  test("ordenação definida no cadastro é respeitada", () => {
    deepStrictEqual(pagesForMenu([page({ id: "ultimo", published: true, sort_order: 2 }), page({ id: "primeiro", published: true, sort_order: 0 })], "inicio").map((p) => p.id), ["primeiro", "ultimo"]);
  });
  test("posição 2 insere a nova subpágina como segundo item e renumera o menu", () => {
    const pages = [
      page({ id: "primeiro", title: "Primeiro", sort_order: 0 }),
      page({ id: "segundo", title: "Segundo", sort_order: 1 }),
      page({ id: "terceiro", title: "Terceiro", sort_order: 2 }),
    ];
    const ordered = placePageAtPosition(pages, page({ id: "novo", title: "Novo", sort_order: 3 }), 2);
    deepStrictEqual(ordered.map((item) => [item.id, item.sort_order]), [["primeiro", 0], ["novo", 1], ["segundo", 2], ["terceiro", 3]]);
  });
  test("mover uma subpágina para a posição 1 não altera a ordem de outro menu", () => {
    const pages = [
      page({ id: "a", title: "A", sort_order: 0 }),
      page({ id: "b", title: "B", sort_order: 1 }),
      page({ id: "lideres", title: "Líderes", menu_key: "lideres", sort_order: 0 }),
    ];
    const moved = page({ id: "b", title: "B", sort_order: 1 });
    const ordered = placePageAtPosition(pages, moved, 1);
    deepStrictEqual(ordered.map((item) => item.id), ["b", "a"]);
    deepStrictEqual(ordered.map((item) => item.sort_order), [0, 1]);
    strictEqual(pages.find((item) => item.id === "lideres")?.sort_order, 0);
  });
  test("endereço normaliza acentos e espaços", () => {
    strictEqual(pageSlug("Ações do Distrito LC-11"), "acoes-do-distrito-lc-11");
  });
});