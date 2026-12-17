import assert from "node:assert/strict";
import test from "node:test";
import { parcelaPrice, simularPortabilidade, validarSimulacao } from "../src/analytics.mjs";
import { parseCsvContratos, parseNumeroBR } from "../src/pipeline.mjs";

// Fuzz determinístico (seed fixa): entrada hostil nunca gera NaN
// silencioso nem exceção fora do contrato (RangeError validado).
function rng(seed) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

test("fuzz 3000: simulação válida sempre finita e coerente", () => {
  const r = rng(42);
  for (let i = 0; i < 3000; i += 1) {
    const entrada = {
      saldo: 100 + r() * 999900,
      meses: 1 + Math.floor(r() * 96),
      taxaAtual: r() * 20,
      taxaNova: r() * 20,
    };
    const sim = simularPortabilidade(entrada);
    for (const v of [sim.parcelaAtual, sim.parcelaNova, sim.economiaTotal]) {
      assert.ok(Number.isFinite(v), `não finito em ${i}`);
    }
    // Coerência: economia = diferença de juros = diferença de parcelas × n.
    assert.ok(Math.abs(sim.economiaTotal - sim.economiaMensal * sim.meses) < 1e-6);
    assert.equal(sim.valeAPena, entrada.taxaNova < entrada.taxaAtual);
  }
});

test("fuzz 2000: parcela cresce com a taxa e cai com o prazo", () => {
  const r = rng(7);
  for (let i = 0; i < 2000; i += 1) {
    const saldo = 100 + r() * 100000;
    const taxa = r() * 10;
    const meses = 2 + Math.floor(r() * 60);
    assert.ok(parcelaPrice(saldo, taxa + 0.5, meses) > parcelaPrice(saldo, taxa, meses));
    assert.ok(parcelaPrice(saldo, taxa, meses + 1) < parcelaPrice(saldo, taxa, meses));
  }
});

test("fuzz 2000: validarSimulacao nunca lança, sempre lista", () => {
  const r = rng(99);
  const lixo = [NaN, Infinity, -Infinity, "x", null, undefined, {}, []];
  for (let i = 0; i < 2000; i += 1) {
    const pega = () => (r() < 0.4 ? lixo[Math.floor(r() * lixo.length)] : (r() - 0.5) * 2e6);
    const erros = validarSimulacao({
      saldo: pega(), meses: pega(), taxaAtual: pega(), taxaNova: pega(),
    });
    assert.ok(Array.isArray(erros));
  }
});

test("fuzz 1000: CSV aleatório nunca lança nem gera contrato inválido", () => {
  const r = rng(1234);
  const alfabeto = "abcXYZ0123456789;,.\n<>\"'=R$ ";
  for (let i = 0; i < 1000; i += 1) {
    let texto = "";
    const tamanho = Math.floor(r() * 400);
    for (let j = 0; j < tamanho; j += 1) texto += alfabeto[Math.floor(r() * alfabeto.length)];
    const { contratos } = parseCsvContratos(texto);
    for (const c of contratos) {
      assert.ok(Number.isFinite(c.saldo) && c.saldo >= 100);
      assert.ok(Number.isInteger(c.meses));
      assert.ok(c.apelido.length <= 60);
    }
  }
});

test("fuzz 1000: parseNumeroBR só devolve finito ou null", () => {
  const r = rng(555);
  const alfabeto = "0123456789.,-eEabcR$ ";
  for (let i = 0; i < 1000; i += 1) {
    let texto = "";
    const tamanho = Math.floor(r() * 20);
    for (let j = 0; j < tamanho; j += 1) texto += alfabeto[Math.floor(r() * alfabeto.length)];
    const v = parseNumeroBR(texto);
    assert.ok(v === null || Number.isFinite(v), texto);
  }
});
