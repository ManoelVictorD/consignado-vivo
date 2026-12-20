import assert from "node:assert/strict";
import test from "node:test";

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// Regressão 2026-12-20: material público sem travessão (regra do Manoel).
// Cobre o que o visitante lê: página, README, código que gera texto e dados.
const raiz = new URL("..", import.meta.url).pathname;
function coletar(dir, exts) {
  const saida = [];
  for (const nome of readdirSync(dir)) {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) saida.push(...coletar(caminho, exts));
    else if (exts.some((e) => nome.endsWith(e))) saida.push(caminho);
  }
  return saida;
}
const arquivos = [
  join(raiz, "index.html"),
  join(raiz, "README.md"),
  ...coletar(join(raiz, "src"), [".js", ".mjs"]),
];
try { arquivos.push(...coletar(join(raiz, "data"), [".json"])); } catch { /* sem pasta data */ }

test("sem travessão no material público", () => {
  for (const arquivo of arquivos) {
    assert.ok(!readFileSync(arquivo, "utf8").includes("\u2014"), arquivo);
  }
});
