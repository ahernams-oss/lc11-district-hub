import { test } from "node:test";
import { strictEqual } from "node:assert";
import { publisherOnly, publisherCanAccess, publisherCanUpload } from "./publisher-access";

test("publicador pode acessar cadastro de documentos", () => {
  strictEqual(publisherCanAccess("/admin/documentos/novo"), true);
});
test("publicador pode acessar cadastro e anos de eventos", () => {
  strictEqual(publisherCanAccess("/admin/eventos/novo"), true);
  strictEqual(publisherCanAccess("/admin/eventos/ano/2026-2027"), true);
});
test("publicador pode acessar cadastro de notícias", () => {
  strictEqual(publisherCanAccess("/admin/noticias/novo"), true);
});
test("publicador não acessa usuários ou outras áreas administrativas", () => {
  for (const path of ["/admin/usuarios", "/admin/conteudo", "/admin/relatorios", "/admin/documentos/categorias", "/admin/documentos/auditoria", "/admin/projetos", "/admin/noticias-falsas"]) strictEqual(publisherCanAccess(path), false);
});
test("publicador envia imagens apenas para notícias e eventos", () => {
  strictEqual(publisherCanUpload("news"), true);
  strictEqual(publisherCanUpload("events"), true);
  strictEqual(publisherCanUpload("leaders"), false);
  strictEqual(publisherCanUpload("content"), false);
});
test("perfil publicador não reduz as permissões de outros perfis existentes", () => {
  strictEqual(publisherOnly(["publicador"]), true);
  strictEqual(publisherOnly(["publicador", "admin"]), false);
  strictEqual(publisherOnly(["intermediario"]), false);
});