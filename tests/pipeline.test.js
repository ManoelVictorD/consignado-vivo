import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_BYTES_CSV, MAX_LINHAS_CSV, analisarContratosCsv, parseCsvContratos,
  parseNumeroBR,
} from "../src/pipeline.mjs";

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

// Mutação (A83, fechamento 22/12): gramática do número pt-BR, tetos nas
// fronteiras exatas, rejeitada exata e análise completa do CSV.
test("mutação: parseNumeroBR gramática completa, sem aceitar ambíguo", () => {
  assert.equal(parseNumeroBR(" 42,00 "), 42);
  assert.equal(parseNumeroBR("R$1.234,56"), 1234.56);
  assert.equal(parseNumeroBR("1R$ 000"), null);
  assert.equal(parseNumeroBR("12.345,67"), 12345.67);
  assert.equal(parseNumeroBR("1.234.567,89"), 1234567.89);
  assert.equal(parseNumeroBR("1234"), 1234);
  assert.equal(parseNumeroBR("1234,56"), 1234.56);
  assert.equal(parseNumeroBR("+1.5"), null);
  assert.equal(parseNumeroBR("1.5e3"), null);
  assert.equal(parseNumeroBR("10.000"), 10000);
  assert.equal(parseNumeroBR("-10.000"), -10000);
  assert.equal(parseNumeroBR("1234.567"), 1234.567);
  assert.equal(parseNumeroBR("1.2345"), 1.2345);
  assert.equal(parseNumeroBR("1.234.567"), 1234567);
});

test("mutação: CSV tetos exatos e rejeitada com número/motivo exatos", () => {
  assert.deepEqual(parseCsvContratos(null),
    { contratos: [], rejeitadas: [], erro: "conteúdo inválido" });
  assert.deepEqual(parseCsvContratos("x".repeat(MAX_BYTES_CSV + 1)),
    { contratos: [], rejeitadas: [], erro: "arquivo acima do teto de 1 MB" });
  const noTetoBytes = parseCsvContratos("x".repeat(MAX_BYTES_CSV));
  assert.equal(noTetoBytes.erro, null);
  assert.deepEqual(noTetoBytes.rejeitadas,
    [{ numero: 1, motivo: "esperado apelido;saldo;meses;taxa_atual" }]);
  assert.deepEqual(parseCsvContratos(Array(501).fill("A;10000;24;3,48").join("\n")),
    { contratos: [], rejeitadas: [], erro: "acima do teto de 500 linhas" });
  const noTetoLinhas = parseCsvContratos(Array(500).fill("x").join("\n"));
  assert.equal(noTetoLinhas.erro, null);
  assert.equal(noTetoLinhas.rejeitadas.length, 500);

  const comBrancos = parseCsvContratos("A;10000;24;3,48\n   \nB;20000;12;2,74");
  assert.equal(comBrancos.contratos.length, 2);
  assert.deepEqual(comBrancos.rejeitadas, []);
  assert.deepEqual(
    parseCsvContratos(" apelido ; saldo ; meses ; taxa_atual \nA;10000;24;3,48").rejeitadas,
    []);
  assert.deepEqual(parseCsvContratos("A;10000;24;3,48\napelido;saldo;meses;taxa_atual").rejeitadas,
    [{ numero: 2, motivo: "saldo fora da faixa aceita" }]);
  assert.deepEqual(parseCsvContratos("xapelido;saldo;meses;taxa_atual").rejeitadas,
    [{ numero: 1, motivo: "saldo fora da faixa aceita" }]);
  assert.deepEqual(parseCsvContratos("apelidoX;saldo;meses;taxa_atual").rejeitadas,
    [{ numero: 1, motivo: "saldo fora da faixa aceita" }]);
  assert.deepEqual(parseCsvContratos("sozinho").rejeitadas,
    [{ numero: 1, motivo: "esperado apelido;saldo;meses;taxa_atual" }]);
  for (const saldo of ["99,99", "1000001", "abc"]) {
    assert.deepEqual(parseCsvContratos(`A;${saldo};24;3,48`).rejeitadas,
      [{ numero: 1, motivo: "saldo fora da faixa aceita" }]);
  }
  for (const meses of ["0", "97", "1,5", "abc"]) {
    assert.deepEqual(parseCsvContratos(`A;10000;${meses};3,48`).rejeitadas,
      [{ numero: 1, motivo: "meses fora da faixa aceita" }]);
  }
  for (const taxa of ["-0,1", "20,1", "abc"]) {
    assert.deepEqual(parseCsvContratos(`A;10000;24;${taxa}`).rejeitadas,
      [{ numero: 1, motivo: "taxa_atual fora da faixa aceita" }]);
  }
  const apelido = parseCsvContratos("  Ana\u0007\u202eMaria  ;10000;24;3,48");
  assert.equal(apelido.contratos[0].apelido, "AnaMaria");
});

test("mutação: analisarContratosCsv completa, erro tratado e soma exata", () => {
  const csv = "apelido;saldo;meses;taxa_atual\nA;10000;24;3,48\nB;20000;12;3,48\nC;abc;12;3,48";
  const analise = analisarContratosCsv(csv, 2.74);
  assert.equal(analise.erro, null);
  assert.equal(analise.linhas.length, 2);
  assert.deepEqual(analise.linhas[0].contrato,
    { apelido: "A", saldo: 10000, meses: 24, taxaAtual: 3.48 });
  assert.equal(analise.linhas[0].sim.taxaNova, 2.74);
  assert.ok(Math.abs(analise.linhas[0].sim.parcelaNova - 574.06) <= 0.01);
  assert.equal(analise.economiaTotal,
    analise.linhas[0].sim.economiaTotal + analise.linhas[1].sim.economiaTotal);
  assert.ok(analise.economiaTotal > 0);
  assert.deepEqual(analise.rejeitadas,
    [{ numero: 4, motivo: "saldo fora da faixa aceita" }]);

  assert.deepEqual(analisarContratosCsv(null, 2.74),
    { linhas: [], rejeitadas: [], erro: "conteúdo inválido", economiaTotal: 0 });
  for (const taxaNova of [-0.1, 20.1, NaN, Infinity]) {
    assert.deepEqual(analisarContratosCsv(csv, taxaNova), {
      linhas: [],
      rejeitadas: [{ numero: 4, motivo: "saldo fora da faixa aceita" }],
      erro: "taxa nova inválida: informe entre 0% e 20% ao mês no simulador antes de importar",
      economiaTotal: 0,
    });
  }
  assert.equal(analisarContratosCsv(csv, 0).erro, null);
  assert.equal(analisarContratosCsv(csv, 20).erro, null);
  assert.equal(analisarContratosCsv(csv, 0).linhas.length, 2);
});
