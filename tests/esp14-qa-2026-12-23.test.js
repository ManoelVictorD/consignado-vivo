// ESP-14 QA (2026-12-23): componente isolado, estresse com 500
// contratos, pentest, snapshot, compatibilidade, dispositivo,
// offline/PWA, caos, aceitacao, exploratorio e usabilidade com teste
// executavel na suite que o CI roda (node --test tests/*.test.js).
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  gerarCsvSimulacao,
  gerarResumoTexto,
  simularPortabilidade,
} from "../src/analytics.mjs";
import { linhaVazia, montarCarregando, montarVazio } from "../src/estados.mjs";
import { analisarContratosCsv, parseCsvContratos } from "../src/pipeline.mjs";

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

const sim = () => simularPortabilidade({
  saldo: 10000, meses: 24, taxaAtual: 2.5, taxaNova: 1.5,
});

describe("componente isolado e snapshot de saida", () => {
  it("estados da UI isolados com papel e proxima acao", () => {
    const carregando = montarCarregando(fakeDoc(), "Carregando contratos");
    assert.equal(carregando.attrs.role, "status");
    const vazio = montarVazio(fakeDoc(), "Nenhum contrato", "Importe um CSV");
    assert.ok(JSON.stringify(vazio).includes("Importe um CSV"));
    const linha = linhaVazia(fakeDoc(), 4, "Sem linhas", "Importe um CSV");
    assert.equal(linha.tag, "tr");
  });

  it("snapshot deterministico do resumo e do CSV da simulacao", () => {
    const resumo = gerarResumoTexto(sim(), "Confira as condicoes.");
    assert.match(resumo, /R\$/);
    assert.equal(resumo, gerarResumoTexto(sim(), "Confira as condicoes."));
    const csv = gerarCsvSimulacao(sim());
    assert.equal(csv, gerarCsvSimulacao(sim()));
    assert.ok(csv.split("\n").length >= 2);
    assert.ok(!/(^|;)=/.test(csv));
  });
});

describe("estresse com 500 contratos", () => {
  it("CSV no teto analisa tudo e acima do teto e recusado", () => {
    const linhas = ["apelido;saldo;meses;taxa_atual"];
    for (let i = 0; i < 499; i += 1) {
      linhas.push(`Contrato ${i};10000;24;2,5`);
    }
    const inicio = Date.now();
    const resultado = analisarContratosCsv(linhas.join("\n"), 1.5);
    assert.equal(resultado.erro, null);
    assert.equal(resultado.linhas.length, 499);
    assert.ok(Number.isFinite(resultado.economiaTotal));
    assert.ok(resultado.economiaTotal > 0);
    assert.ok(Date.now() - inicio < 5000);
    const acima = analisarContratosCsv(
      [...linhas, "Extra;10000;24;2,5", "Extra2;10000;24;2,5"].join("\n"),
      1.5,
    );
    assert.match(acima.erro, /teto/);
  });
});

describe("pentest e caos", () => {
  it("apelido hostil nao vira HTML nem formula e entrada quebrada nao lanca", () => {
    const csv = [
      "apelido;saldo;meses;taxa_atual",
      "<script>alert(1)</script>;10000;24;2,5",
      "=2+5;10000;24;2,5",
    ].join("\n");
    const { contratos } = parseCsvContratos(csv);
    for (const contrato of contratos) {
      assert.ok(contrato.apelido.length <= 60);
    }
    const html = readFileSync("index.html", "utf8");
    assert.match(html, /connect-src 'none'/);
    const app = readFileSync("src/app.mjs", "utf8");
    assert.ok(!app.includes("innerHTML"));
    for (const entrada of [null, undefined, 42, {}, []]) {
      assert.doesNotThrow(() => parseCsvContratos(entrada));
    }
    assert.match(analisarContratosCsv("x", Number.NaN).erro, /taxa nova/);
  });
});

describe("compatibilidade, dispositivo e offline", () => {
  it("sem recurso externo, viewport e breakpoint de celular", () => {
    const html = readFileSync("index.html", "utf8");
    assert.match(html, /name="viewport"/);
    assert.ok(!/<(script|img)[^>]+src="https?:\/\//.test(html));
    assert.ok(!/<link[^>]+rel="stylesheet"[^>]+href="https?:\/\//.test(html));
    const css = readFileSync("styles.css", "utf8");
    assert.match(css, /@media \(max-width: 720px\)/);
    const pkg = JSON.parse(readFileSync("package.json", "utf8"));
    assert.match(pkg.engines.node, /24/);
  });

  it("PWA com manifest, service worker e precache do proprio dominio", () => {
    const manifest = JSON.parse(readFileSync("manifest.webmanifest", "utf8"));
    assert.ok(manifest.name || manifest.short_name);
    const sw = readFileSync("sw.js", "utf8");
    assert.match(sw, /PRECACHE/);
    assert.match(sw, /url\.origin !== self\.location\.origin/);
    assert.match(sw, /e\.request\.method !== 'GET'/);
    const registro = readFileSync("sw-register.js", "utf8");
    assert.match(registro, /serviceWorker.*register\('sw\.js'\)/s);
    const html = readFileSync("index.html", "utf8");
    assert.match(html, /rel="manifest"/);
    assert.match(html, /sw-register\.js/);
  });
});

describe("aceitacao, exploratorio e usabilidade", () => {
  it("criterio de aceitacao: portabilidade mais barata economiza e diz o proximo passo", () => {
    const resultado = sim();
    assert.equal(resultado.valeAPena, true);
    assert.ok(resultado.economiaTotal > 0);
    assert.ok(resultado.parcelaNova < resultado.parcelaAtual);
    const igual = simularPortabilidade({
      saldo: 10000, meses: 24, taxaAtual: 1.5, taxaNova: 1.5,
    });
    assert.equal(igual.valeAPena, false);
    assert.equal(igual.economiaTotal, 0);
  });

  it("charter exploratorio: limites do simulador sem surpresa", () => {
    const casos = [
      { saldo: 100, meses: 1, taxaAtual: 0.1, taxaNova: 0.1 },
      { saldo: 100000, meses: 96, taxaAtual: 10, taxaNova: 0.1 },
      { saldo: 5000, meses: 12, taxaAtual: 1, taxaNova: 3 },
    ];
    for (const caso of casos) {
      const resultado = simularPortabilidade(caso);
      assert.ok(Number.isFinite(resultado.parcelaAtual));
      assert.ok(Number.isFinite(resultado.economiaTotal));
    }
    const csv = parseCsvContratos("apelido;saldo;meses;taxa_atual\n;10000;24;2,5");
    assert.equal(csv.contratos[0].apelido, "Contrato 1");
  });

  it("usabilidade: rotulos, aria-live e foco visivel na pagina", () => {
    const html = readFileSync("index.html", "utf8");
    assert.match(html, /aria-live/);
    assert.match(html, /<label/);
    const css = readFileSync("styles.css", "utf8")
      + readFileSync("elevacao-a11y.css", "utf8");
    assert.match(css, /:focus-visible/);
    assert.match(css, /forced-colors: active/);
  });
});
