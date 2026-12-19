// Regressao da auditoria especializada de 2026-12-19 (AUD-04):
// scrollable-region-focusable nas 2 tabelas e CLS do hero.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KPIS } from "../src/data.mjs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../src/app.mjs", import.meta.url), "utf8");

describe("regressao 2026-12-19 scrollable-region-focusable", () => {
  it("toda tabela rolavel focavel, com papel e rotulo", () => {
    const regioes = html.match(/<div class="tabela-rolavel"[^>]*>/g) || [];
    assert.equal(regioes.length, 2);
    for (const r of regioes) {
      assert.match(r, /tabindex="0"/);
      assert.match(r, /role="region"/);
      assert.match(r, /aria-label="Tabela rolável:/);
    }
  });
  it("CLS: KPIs e fonte do hero pre-renderizados, iguais aos dados", () => {
    for (const k of KPIS) assert.ok(html.includes(`>${k.valor}</div>`), k.id);
    assert.match(html, /id="hero-fonte">Fonte dos números do programa:/);
    assert.match(app, /kpis\.replaceChildren\(\)/);
  });
});
