// Frescor de dados (A85): contexto oficial com fonte/data em cada
// número e validade declarada — o teto obriga revisar a fonte (novo
// balanço do MTE) em vez de exibir dado velho como atual.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { FRESCOR, KPIS, TAXAS } from "../src/data.mjs";

test("frescor: dentro da validade declarada", () => {
  const idade = (Date.now() - Date.parse(FRESCOR.coletadoEm)) / 86400000;
  assert.ok(idade >= 0 && idade <= FRESCOR.validadeDias,
    `dados com ${Math.floor(idade)} dias (validade ${FRESCOR.validadeDias}, revisar até ${FRESCOR.revisarAte}): buscar novo balanço do MTE`);
});

test("frescor: data/ gerado bate com src/ e carrega fonte/data", () => {
  const contexto = JSON.parse(
    readFileSync(new URL("../data/contexto-oficial.json", import.meta.url), "utf8"),
  );
  assert.equal(contexto.frescor.coletadoEm, FRESCOR.coletadoEm);
  assert.equal(contexto.kpis.length, KPIS.length);
  assert.equal(contexto.taxas.length, TAXAS.length);
  for (const item of [...contexto.kpis, ...contexto.taxas]) {
    assert.ok(item.fonte && item.dataFonte, `item sem fonte/data: ${item.id}`);
  }
});
