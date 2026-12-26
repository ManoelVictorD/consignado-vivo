import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { simularPortabilidade, validarSimulacao } from "../src/analytics.mjs";

// ESP-14 (ISTQB 4.2.4), 2026-12-26: o estado da decisão de
// portabilidade muda com a relação entre as taxas. Estados: vale a
// pena (taxa nova menor), empate (taxas iguais) e não vale (taxa
// nova maior). Evento: a pessoa edita a taxa nova da simulação.
// Transições válidas: não vale para empate, empate para vale, vale
// de volta para não vale. Cobertura: 3 de 3 estados e 2 transições
// inválidas tentadas com entrada fora dos limites, que a validação
// recusa antes de qualquer estado novo ser calculado.
const base = { saldo: 20000, meses: 36, taxaAtual: 2.5 };

describe("transição de estado da portabilidade (ESP-14)", () => {
  it("taxa nova maior não vale, igual empata, menor vale", () => {
    const pior = simularPortabilidade({ ...base, taxaNova: 3.0 });
    assert.equal(pior.valeAPena, false);
    assert.ok(pior.economiaTotal < 0);
    const empate = simularPortabilidade({ ...base, taxaNova: 2.5 });
    assert.equal(empate.valeAPena, false);
    assert.equal(empate.economiaTotal, 0);
    const melhor = simularPortabilidade({ ...base, taxaNova: 1.8 });
    assert.equal(melhor.valeAPena, true);
    assert.ok(melhor.economiaTotal > 0);
    assert.ok(melhor.parcelaNova < melhor.parcelaAtual);
  });

  it("entrada inválida não produz estado novo", () => {
    assert.ok(validarSimulacao({ ...base, taxaNova: -1 }).length > 0);
    assert.ok(
      validarSimulacao({ saldo: 0, meses: 36, taxaAtual: 2.5, taxaNova: 1.8 })
        .length > 0,
    );
    assert.throws(() =>
      simularPortabilidade({ ...base, taxaNova: Number.NaN }),
    );
  });
});
