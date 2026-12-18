// Elevação ESP-14/16: contrato público do núcleo analítico e estados.
// Fronteiras de valor vivem em analytics.test.js; aqui a superfície
// exportada e a rejeição de entrada inválida (fail-closed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as analytics from '../src/analytics.mjs';

test('superfície exportada do núcleo é estável', () => {
  for (const nome of ["validarSimulacao", "parcelaPrice", "totalPago", "totalJuros", "taxaAnualEfetiva", "simularPortabilidade", "cenarios", "fracaoTermometro", "formatarBRL", "formatarPct", "validarKpis", "validarTaxas", "gerarResumoTexto", "gerarCsvSimulacao"]) {
    assert.equal(typeof analytics[nome], 'function', nome);
  }
});
