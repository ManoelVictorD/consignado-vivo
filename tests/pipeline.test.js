import assert from "node:assert/strict";
import test from "node:test";
import { MAX_LINHAS_CSV, parseCsvContratos, parseNumeroBR } from "../src/pipeline.mjs";

test("parseNumeroBR: formatos pt-BR e simples", () => {
  assert.equal(parseNumeroBR("10.000,50"), 10000.5);
  assert.equal(parseNumeroBR("3,48"), 3.48);
  assert.equal(parseNumeroBR("10000.50"), 10000.5);
  assert.equal(parseNumeroBR("R$ 1.234,56"), 1234.56);
  assert.equal(parseNumeroBR("24"), 24);
});

test("parseNumeroBR: rejeita texto, científico e ambíguo", () => {
  for (const ruim of ["abc", "1e5", "", "1.2.3,4,5", "NaN", "Infinity", "10;20", null, 42]) {
    assert.equal(parseNumeroBR(ruim), null, JSON.stringify(ruim));
  }
});

test("CSV válido com cabeçalho", () => {
  const { contratos, rejeitadas, erro } = parseCsvContratos(
    "apelido;saldo;meses;taxa_atual\nBanco A;10000;24;3,48\nBanco B;5.500,50;18;3,10",
  );
  assert.equal(erro, null);
  assert.equal(rejeitadas.length, 0);
  assert.equal(contratos.length, 2);
  assert.deepEqual(contratos[0], { apelido: "Banco A", saldo: 10000, meses: 24, taxaAtual: 3.48 });
  assert.equal(contratos[1].saldo, 5500.5);
});

test("CSV sem cabeçalho e com linhas em branco", () => {
  const { contratos } = parseCsvContratos("\nBanco A;10000;24;3,48\n\n");
  assert.equal(contratos.length, 1);
});

test("linhas inválidas são rejeitadas com motivo, sem quebrar as boas", () => {
  const { contratos, rejeitadas } = parseCsvContratos([
    "Banco A;10000;24;3,48",
    "curta;10000",
    "Saldo baixo;50;24;3,48",
    "Prazo quebrado;10000;2,5;3,48",
    "Taxa absurda;10000;24;99",
    "Texto;abc;24;3,48",
  ].join("\n"));
  assert.equal(contratos.length, 1);
  assert.equal(rejeitadas.length, 5);
  assert.ok(rejeitadas.every((r) => r.numero >= 2 && r.motivo));
});

test("apelido hostil é limpo e limitado (exibição é textContent)", () => {
  const hostil = `<img src=x onerror=alert(1)>${"A".repeat(200)}`;
  const { contratos } = parseCsvContratos(`${hostil};10000;24;3,48`);
  assert.equal(contratos.length, 1);
  assert.ok(contratos[0].apelido.length <= 60);
  const { contratos: semNome } = parseCsvContratos(";10000;24;3,48");
  assert.match(semNome[0].apelido, /Contrato 1/);
});

test("tetos: linhas e bytes", () => {
  const muitas = Array.from({ length: MAX_LINHAS_CSV + 1 }, () => "A;10000;24;3,48").join("\n");
  assert.match(parseCsvContratos(muitas).erro, /teto/);
  assert.match(parseCsvContratos("A".repeat(1_000_001)).erro, /1 MB/);
  assert.equal(parseCsvContratos(null).erro, "conteúdo inválido");
});

test("extremos aceitos na borda dos limites", () => {
  const { contratos, rejeitadas } = parseCsvContratos(
    "Min;100;1;0\nMax;1000000;96;20",
  );
  assert.equal(rejeitadas.length, 0);
  assert.equal(contratos.length, 2);
});
