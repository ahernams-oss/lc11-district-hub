import { test } from "node:test";
import assert from "node:assert/strict";

import { buildPixPayload, getPixCopyPaste } from "./pix";

const EMAIL_KEY = "distritolc11.lcif@gmail.com";
const OLD_CNPJ_KEY = "27784685000160";

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
    }
    crc &= 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

test("PIX key is the district e-mail inside the merchant account field", () => {
  const payload = buildPixPayload();
  const expectedKeyField = `01${String(EMAIL_KEY.length).padStart(2, "0")}${EMAIL_KEY}`;
  assert.ok(payload.includes(`br.gov.bcb.pix${expectedKeyField}`), payload);
});

test("PIX payload no longer carries the old CNPJ key", () => {
  assert.ok(!buildPixPayload().includes(OLD_CNPJ_KEY));
  assert.ok(!buildPixPayload(10000).includes(OLD_CNPJ_KEY));
});

test("PIX payload keeps a valid checksum and the requested amount", () => {
  const payload = buildPixPayload(12345);
  assert.equal(payload.startsWith("000201"), true);
  assert.ok(payload.includes("5406123.45"), payload);
  assert.equal(payload.slice(-8, -4), "6304");
  assert.equal(payload.slice(-4), crc16Ccitt(payload.slice(0, -4)));
});

test("copy-paste code is the same payload the QR code encodes", () => {
  assert.equal(getPixCopyPaste(5000), buildPixPayload(5000));
});

test("identificação do destino entra no campo de referência do PIX", () => {
  const lcif = buildPixPayload(10000, "LCIF");
  const lc11 = buildPixPayload(10000, "LC11");
  assert.ok(lcif.includes("62080504LCIF"));
  assert.ok(lc11.includes("62080504LC11"));
});
