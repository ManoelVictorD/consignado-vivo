import assert from "node:assert/strict";
import test from "node:test";
import {
  cenarios, formatarBRL, formatarPct, fracaoTermometro, gerarCsvSimulacao,
  gerarResumoTexto, parcelaPrice, simularPortabilidade, taxaAnualEfetiva,
  totalJuros, totalPago, validarKpis, validarSimulacao, validarTaxas,
} from "../src/analytics.mjs";
import { AVISO, KPIS, PADRAO, TAXAS } from "../src/data.mjs";

const perto = (a, b, tol = 0.01) => Math.abs(a - b) <= tol;

// Valores de referência calculados à mão (tabela Price):
// PMT = P*i/(1-(1+i)^-n). R$ 10.000 em 24 meses:
// 3,48% a.m. → R$ 621,42/mês, juros R$ 4.914,10
// 2,74% a.m. → R$ 574,06/mês, juros R$ 3.777,43
// 1,93% a.m. → R$ 524,53/mês, juros R$ 2.588,67
test("Price: parcela do exemplo da dor (10 mil, 24 meses, 3,48%)", () => {
  assert.ok(perto(parcelaPrice(10000, 3.48, 24), 621.42));
  assert.ok(perto(totalJuros(10000, 3.48, 24), 4914.10));
  assert.ok(perto(totalPago(10000, 3.48, 24), 14914.10));
});

test("Price: portabilidade 2,74% e garantia 1,93%", () => {
  assert.ok(perto(parcelaPrice(10000, 2.74, 24), 574.06));
  assert.ok(perto(parcelaPrice(10000, 1.93, 24), 524.53));
  assert.ok(perto(totalJuros(10000, 1.93, 24), 2588.67));
});

test("Price: casos-limite exatos (taxa zero, 1 mês, conhecido 1%)", () => {
  assert.equal(parcelaPrice(1200, 0, 12), 100);
  assert.ok(perto(parcelaPrice(5000, 2, 1), 5100, 1e-9));
  assert.ok(perto(parcelaPrice(1000, 1, 12), 88.8488, 0.0001));
});

test("Price: amortização fecha — saldo zera na última parcela", () => {
  // Simula mês a mês: juros sobre saldo, resto amortiza.
  let saldo = 10000;
  const pmt = parcelaPrice(10000, 3.48, 24);
  for (let mes = 0; mes < 24; mes += 1) {
    saldo = saldo * 1.0348 - pmt;
  }
  assert.ok(Math.abs(saldo) < 1e-6, `saldo final ${saldo}`);
});

test("Price: entradas inválidas lançam RangeError", () => {
  assert.throws(() => parcelaPrice(0, 1, 12), RangeError);
  assert.throws(() => parcelaPrice(-5, 1, 12), RangeError);
  assert.throws(() => parcelaPrice(1000, -0.1, 12), RangeError);
  assert.throws(() => parcelaPrice(1000, 1, 0), RangeError);
  assert.throws(() => parcelaPrice(1000, 1, 2.5), RangeError);
  assert.throws(() => parcelaPrice(NaN, 1, 12), RangeError);
});

test("taxa anual efetiva: 3,48% a.m. = 50,76% a.a.; 0% = 0%", () => {
  assert.ok(perto(taxaAnualEfetiva(3.48), 50.76));
  assert.ok(perto(taxaAnualEfetiva(2.74), 38.32));
  assert.equal(taxaAnualEfetiva(0), 0);
  assert.throws(() => taxaAnualEfetiva(-1), RangeError);
});

test("portabilidade padrão: economia de R$ 1.136,67 no total", () => {
  const sim = simularPortabilidade(PADRAO);
  assert.ok(perto(sim.economiaTotal, 1136.67));
  assert.ok(perto(sim.economiaMensal, 47.36));
  assert.equal(sim.valeAPena, true);
  assert.ok(perto(sim.economiaTotal, sim.jurosAtual - sim.jurosNovo, 1e-9));
});

test("portabilidade para taxa maior: economia negativa é reportada", () => {
  const sim = simularPortabilidade({ saldo: 10000, meses: 24, taxaAtual: 1.93, taxaNova: 3.48 });
  assert.ok(sim.economiaTotal < 0);
  assert.equal(sim.valeAPena, false);
});

test("portabilidade com taxas iguais: economia zero", () => {
  const sim = simularPortabilidade({ saldo: 8000, meses: 12, taxaAtual: 2.5, taxaNova: 2.5 });
  assert.equal(sim.economiaTotal, 0);
  assert.equal(sim.valeAPena, false);
});

test("extremos válidos: saldo máximo, prazo máximo, taxa zero", () => {
  const sim = simularPortabilidade({ saldo: 1000000, meses: 96, taxaAtual: 20, taxaNova: 0 });
  assert.ok(Number.isFinite(sim.parcelaAtual));
  assert.ok(perto(sim.parcelaNova, 1000000 / 96, 1e-9));
  const min = simularPortabilidade({ saldo: 100, meses: 1, taxaAtual: 0, taxaNova: 0 });
  assert.equal(min.parcelaAtual, 100);
});

test("validarSimulacao aponta cada campo fora da faixa", () => {
  assert.deepEqual(validarSimulacao(PADRAO), []);
  const erros = validarSimulacao({ saldo: 50, meses: 0, taxaAtual: -1, taxaNova: 99 });
  assert.equal(erros.length, 4);
  assert.equal(validarSimulacao({ saldo: NaN, meses: 2.5, taxaAtual: "x", taxaNova: undefined }).length, 4);
  assert.throws(
    () => simularPortabilidade({ saldo: 50, meses: 24, taxaAtual: 3, taxaNova: 2 }),
    RangeError,
  );
});

test("cenários: três taxas oficiais, parcela decrescente com a taxa", () => {
  const cs = cenarios(10000, 24, TAXAS);
  assert.equal(cs.length, 3);
  assert.ok(cs[0].parcela > cs[1].parcela && cs[1].parcela > cs[2].parcela);
  assert.ok(perto(cs[0].parcela, 621.42));
});

test("fracaoTermometro: escala linear com teto", () => {
  assert.equal(fracaoTermometro(0, 4), 0);
  assert.equal(fracaoTermometro(2, 4), 0.5);
  assert.equal(fracaoTermometro(9, 4), 1);
  assert.throws(() => fracaoTermometro(1, 0), RangeError);
  assert.throws(() => fracaoTermometro(-1, 4), RangeError);
});

test("formatação pt-BR", () => {
  assert.match(formatarBRL(621.42), /R\$\s621,42/);
  assert.equal(formatarPct(3.48), "3,48%");
  assert.equal(formatarPct(10.8), "10,80%");
  assert.throws(() => formatarBRL(Infinity), RangeError);
  assert.throws(() => formatarPct(NaN), RangeError);
});

test("dados oficiais: todo KPI/taxa com fonte e data", () => {
  assert.deepEqual(validarKpis(KPIS), []);
  assert.deepEqual(validarTaxas(TAXAS), []);
  assert.equal(TAXAS.find((t) => t.id === "media").taxaMes, 3.48);
  assert.equal(TAXAS.find((t) => t.id === "portabilidade").taxaMes, 2.74);
  assert.equal(TAXAS.find((t) => t.id === "garantia").taxaMes, 1.93);
});

test("validadores pegam fonte ausente e duplicidade", () => {
  assert.ok(validarKpis([{ id: "a", rotulo: "x", valor: "1" }]).length >= 1);
  assert.ok(validarKpis([
    { id: "a", rotulo: "x", valor: "1", fonte: "f", dataFonte: "d" },
    { id: "a", rotulo: "y", valor: "2", fonte: "f", dataFonte: "d" },
  ]).length >= 1);
  assert.ok(validarTaxas([{ id: "a", taxaMes: 99, fonte: "f", dataFonte: "d" }]).length >= 1);
  assert.ok(validarTaxas([{ id: "a", taxaMes: 2 }]).length >= 1);
});

test("exportações: resumo com aviso e CSV pt-BR", () => {
  const sim = simularPortabilidade(PADRAO);
  const texto = gerarResumoTexto(sim, AVISO);
  assert.match(texto, /não é proposta de crédito/);
  assert.match(texto, /621,42/);
  const csv = gerarCsvSimulacao(sim);
  assert.match(csv, /^cenario;taxa_mes_pct/m);
  assert.match(csv, /atual;3,48;621,42/);
  assert.match(csv, /economia;;47,36;1136,67/);
});

// Mutação (A83, fechamento 22/12): mensagens exatas e fronteiras, para
// mutante de string/operador/condição não sobreviver trocando o texto
// que a pessoa lê ou aceitando/rejeitando o valor da borda.
const semNbspMut = (s) => s.replace(/\u00a0/g, " ");
const erroExatoMut = (fn, mensagem) =>
  assert.throws(fn, (e) => e instanceof RangeError && e.message === mensagem);

test("mutação: mensagens exatas de erro de domínio", () => {
  erroExatoMut(() => parcelaPrice(0, 1, 12), "principal deve ser positivo");
  erroExatoMut(() => parcelaPrice(NaN, 1, 12), "principal deve ser positivo");
  erroExatoMut(() => parcelaPrice(1000, -1, 12), "taxa não pode ser negativa");
  erroExatoMut(() => parcelaPrice(1000, NaN, 12), "taxa não pode ser negativa");
  erroExatoMut(() => parcelaPrice(1000, 1, 0), "meses deve ser inteiro >= 1");
  erroExatoMut(() => parcelaPrice(1000, 1, 1.5), "meses deve ser inteiro >= 1");
  erroExatoMut(() => taxaAnualEfetiva(-1), "taxa não pode ser negativa");
  erroExatoMut(() => taxaAnualEfetiva(NaN), "taxa não pode ser negativa");
  erroExatoMut(() => fracaoTermometro(-1, 10), "taxa não pode ser negativa");
  erroExatoMut(() => fracaoTermometro(NaN, 10), "taxa não pode ser negativa");
  erroExatoMut(() => fracaoTermometro(1, 0), "teto deve ser positivo");
  erroExatoMut(() => fracaoTermometro(1, NaN), "teto deve ser positivo");
  erroExatoMut(() => formatarBRL(NaN), "valor não finito");
  erroExatoMut(() => formatarPct(Infinity), "valor não finito");
});

test("mutação: validarSimulacao nas fronteiras exatas, mensagem por campo", () => {
  assert.deepEqual(validarSimulacao({ ...PADRAO, saldo: 100 }), []);
  assert.deepEqual(validarSimulacao({ ...PADRAO, saldo: 1000000 }), []);
  for (const saldo of [99.99, 1000001, NaN]) {
    assert.deepEqual(validarSimulacao({ ...PADRAO, saldo }).map(semNbspMut),
      ["Saldo devedor deve ficar entre R$ 100,00 e R$ 1.000.000,00."]);
  }
  assert.deepEqual(validarSimulacao({ ...PADRAO, meses: 1 }), []);
  assert.deepEqual(validarSimulacao({ ...PADRAO, meses: 96 }), []);
  for (const meses of [0, 97, 1.5, NaN]) {
    assert.deepEqual(validarSimulacao({ ...PADRAO, meses }),
      ["Prazo restante deve ser um número inteiro entre 1 e 96 meses."]);
  }
  assert.deepEqual(validarSimulacao({ ...PADRAO, taxaAtual: 0, taxaNova: 20 }), []);
  for (const taxaAtual of [-0.1, 20.1, NaN]) {
    assert.deepEqual(validarSimulacao({ ...PADRAO, taxaAtual }),
      ["Taxa atual deve ficar entre 0% e 20% ao mês."]);
  }
  for (const taxaNova of [-0.1, 20.1, NaN]) {
    assert.deepEqual(validarSimulacao({ ...PADRAO, taxaNova }),
      ["Taxa nova deve ficar entre 0% e 20% ao mês."]);
  }
  erroExatoMut(
    () => simularPortabilidade({ ...PADRAO, meses: 0, taxaNova: 21 }),
    "Prazo restante deve ser um número inteiro entre 1 e 96 meses. " +
    "Taxa nova deve ficar entre 0% e 20% ao mês.");
  const sim = simularPortabilidade(PADRAO);
  assert.equal(sim.totalAtual, sim.parcelaAtual * PADRAO.meses);
  assert.equal(sim.totalNovo, sim.parcelaNova * PADRAO.meses);
});

test("mutação: validarKpis/Taxas com problema exato por causa", () => {
  const kpi = { id: "a", rotulo: "r", valor: "v", fonte: "f", dataFonte: "d" };
  assert.deepEqual(validarKpis([kpi, kpi]), ["KPI com id ausente/duplicado: a"]);
  assert.deepEqual(validarKpis([{ rotulo: "r", valor: "v", fonte: "f", dataFonte: "d" }]),
    ["KPI com id ausente/duplicado: undefined"]);
  assert.deepEqual(validarKpis([{ ...kpi, rotulo: "" }]), ["KPI a sem rótulo/valor"]);
  assert.deepEqual(validarKpis([{ ...kpi, valor: "" }]), ["KPI a sem rótulo/valor"]);
  assert.deepEqual(validarKpis([{ ...kpi, fonte: "" }]), ["KPI a sem fonte/data"]);
  assert.deepEqual(validarKpis([{ ...kpi, dataFonte: "" }]), ["KPI a sem fonte/data"]);

  const taxa = { id: "t", taxaMes: 2.74, fonte: "f", dataFonte: "d" };
  assert.deepEqual(validarTaxas([taxa]), []);
  assert.deepEqual(validarTaxas([taxa, taxa]), ["Taxa com id ausente/duplicado: t"]);
  assert.deepEqual(validarTaxas([{ taxaMes: 2.74, fonte: "f", dataFonte: "d" }]),
    ["Taxa com id ausente/duplicado: undefined"]);
  assert.deepEqual(validarTaxas([{ ...taxa, taxaMes: 20 }]), []);
  for (const taxaMes of [0, -1, 20.1, NaN]) {
    assert.deepEqual(validarTaxas([{ ...taxa, taxaMes }]),
      [`Taxa t fora da faixa plausível: ${taxaMes}`]);
  }
  assert.deepEqual(validarTaxas([{ ...taxa, fonte: "" }]), ["Taxa t sem fonte/data"]);
  assert.deepEqual(validarTaxas([{ ...taxa, dataFonte: "" }]), ["Taxa t sem fonte/data"]);
});

test("mutação: resumo e CSV exatos, linha a linha", () => {
  const sim = {
    saldo: 10000, meses: 24, taxaAtual: 3.48, taxaNova: 2.74,
    parcelaAtual: 621.42, parcelaNova: 574.06,
    jurosAtual: 4914.10, jurosNovo: 3777.43,
    totalAtual: 14914.10, totalNovo: 13777.43,
    economiaMensal: 47.36, economiaTotal: 1136.67,
  };
  assert.equal(
    semNbspMut(gerarResumoTexto(sim, "AVISO")),
    "CONSIGNADO VIVO: simulação de portabilidade (tabela Price)\n" +
    "Saldo devedor: R$ 10.000,00 em 24 meses\n" +
    "Taxa atual 3,48% a.m.: parcela R$ 621,42, juros R$ 4.914,10\n" +
    "Taxa nova 2,74% a.m.: parcela R$ 574,06, juros R$ 3.777,43\n" +
    "Economia: R$ 47,36 por mês, R$ 1.136,67 no total\nAVISO");
  assert.equal(
    gerarCsvSimulacao(sim),
    "cenario;taxa_mes_pct;parcela_brl;total_brl;juros_brl\n" +
    "atual;3,48;621,42;14914,10;4914,10\n" +
    "portabilidade;2,74;574,06;13777,43;3777,43\n" +
    "economia;;47,36;1136,67;1136,67\n");
});
