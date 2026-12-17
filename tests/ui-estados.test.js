// ui-estados.test.js — estados carregando/vazio/erro exercitados
// de verdade (A95), com documento mínimo fiel à API usada.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { montarCarregando, montarVazio, linhaVazia } from "../src/estados.mjs";

function fakeDoc() {
  return {
    createElement(tag) {
      return {
        tag, className: "", dataset: {}, children: [], textContent: "",
        attrs: {},
        setAttribute(nome, valor) { this.attrs[nome] = valor; },
        append(...nos) { this.children.push(...nos); },
      };
    },
  };
}

describe("estados da interface (A95)", () => {
  it("carregando: skeleton com aria-busy e role status", () => {
    const node = montarCarregando(fakeDoc(), "Carregando contratos do arquivo…");
    assert.equal(node.dataset.estado, "carregando");
    assert.equal(node.attrs["aria-busy"], "true");
    assert.equal(node.attrs.role, "status");
    assert.equal(node.children[0].className, "skeleton skeleton-linha");
    assert.match(node.children[1].textContent, /Carregando/);
  });

  it("vazio: mensagem com próxima ação, nunca beco sem saída", () => {
    const node = montarVazio(fakeDoc(), "Nenhum contrato analisado ainda.",
      "Cole um CSV ou importe o arquivo para ver a economia.");
    assert.equal(node.dataset.estado, "vazio");
    assert.match(node.children[0].textContent, /importe o arquivo/);
    const linha = linhaVazia(fakeDoc(), 7, "Nenhum contrato válido no CSV.",
      "Confira o cabeçalho apelido;saldo;meses;taxa_atual e tente de novo.");
    assert.equal(linha.children[0].colSpan, 7);
    assert.equal(linha.children[0].dataset.estado, "vazio");
  });

  it("erro de validação segue com role alert no HTML", () => {
    const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
    assert.match(html, /id="sim-erro" class="erro" role="alert"/);
    assert.match(html, /aria-busy="true"/); // skeleton inicial do resultado
  });
});
