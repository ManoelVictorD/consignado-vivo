// Regressão nomeada — auditoria quíntupla 17/12/2026, passadas 3/4:
// 2.1 taxa nova inválida não quebra importação CSV; 2.2 milhar pt-BR
// "10.000" = dez mil; 2.4 validade/rótulo coerentes e fonte primária.
import assert from "node:assert/strict";
import test from "node:test";
import { FONTE_MTE, FRESCOR, KPIS } from "../src/data.mjs";
import { analisarContratosCsv, parseCsvContratos, parseNumeroBR } from "../src/pipeline.mjs";

const CSV = "apelido;saldo;meses;taxa_atual\nBanco A;10.000;24;3,48\nBanco B;5.500,50;18;3,10";

test("regressão 2.2: parse pt-BR de milhar sem decimal", () => {
  assert.equal(parseNumeroBR("10.000"), 10000);
  assert.equal(parseNumeroBR("1.234.567"), 1234567);
  assert.equal(parseNumeroBR("10.000,50"), 10000.5);
  assert.equal(parseNumeroBR("2.74"), 2.74); // decimal com ponto segue decimal
  const { contratos, rejeitadas } = parseCsvContratos(CSV);
  assert.equal(rejeitadas.length, 0);
  assert.equal(contratos[0].saldo, 10000);
});

test("regressão 2.1: taxa nova inválida é erro tratado, não exceção", () => {
  for (const taxaNova of [25, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
    const resultado = analisarContratosCsv(CSV, taxaNova);
    assert.match(resultado.erro, /taxa nova inválida/);
    assert.equal(resultado.linhas.length, 0);
  }
  assert.match(analisarContratosCsv("", 2.74).erro ?? "", /.*/);
  const comRejeitada = analisarContratosCsv(CSV + "\nRuim;abc;24;3,48", 2.74);
  assert.equal(comRejeitada.linhas.length, 2);
  assert.equal(comRejeitada.rejeitadas.length, 1);
  const ok = analisarContratosCsv(CSV, 2.74);
  assert.equal(ok.erro, null);
  assert.equal(ok.linhas.length, 2);
  assert.ok(ok.economiaTotal > 0);
});

test("regressão 2.4: validade curta, rótulo com data e fonte primária", () => {
  assert.ok(FRESCOR.validadeDias <= 60, "taxa mensal não pode valer 120 dias");
  assert.equal(FRESCOR.revisarAte, "2027-01-31");
  const carteira = KPIS.find((k) => k.id === "carteira-ativa");
  assert.doesNotMatch(carteira.rotulo, /hoje/i);
  assert.match(carteira.rotulo, /01\/12\/2026/);
  assert.equal(FONTE_MTE.tipo, "primaria");
  assert.match(FONTE_MTE.url, /^https:\/\/www\.gov\.br\//);
  const inadimplencia = KPIS.find((k) => k.id === "inadimplencia");
  assert.match(inadimplencia.fonte, /secundário|rebaixado/);
});

test("bordas: milhar negativo, apelido bidi e taxa nos limites", () => {
  assert.equal(parseNumeroBR("-10.000"), -10000);
  const { contratos } = parseCsvContratos("apelido;saldo;meses;taxa_atual\nBanco\u202eX;10000;24;3,48");
  assert.equal(contratos[0].apelido, "BancoX");
  assert.equal(analisarContratosCsv(CSV, 0).erro, null);
  assert.equal(analisarContratosCsv(CSV, 20).erro, null);
});

test("bordas de parse: não-texto, R$ com milhar e apelido vazio", () => {
  assert.equal(parseNumeroBR(10000), null);
  assert.equal(parseNumeroBR("R$ 10.000"), 10000);
  assert.equal(parseNumeroBR(""), null);
  const { contratos } = parseCsvContratos("apelido;saldo;meses;taxa_atual\n;10000;24;3,48");
  assert.match(contratos[0].apelido, /Contrato 1/);
});

test("borda: número gigante não vira Infinity silencioso", () => {
  assert.equal(parseNumeroBR("9".repeat(400)), null);
});
