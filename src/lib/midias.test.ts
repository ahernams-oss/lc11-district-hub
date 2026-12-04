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
