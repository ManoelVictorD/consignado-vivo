// Regressões da auditoria quíntupla de 16/12/2026 (frente D): trava de
// Host/Origin e confinamento com separador no serve local.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { caminhoConfinado, caminhoRealConfinado, criarServidor, hostPermitido, originPermitida } from "../scripts/serve.mjs";

test("hostPermitido: só loopback na porta do servidor", () => {
  assert.equal(hostPermitido("127.0.0.1:4173", 4173), true);
  assert.equal(hostPermitido("localhost:4173", 4173), true);
  assert.equal(hostPermitido("[::1]:4173", 4173), true);
  assert.equal(hostPermitido("evil.example:4173", 4173), false);
  assert.equal(hostPermitido("127.0.0.1:9999", 4173), false);
  assert.equal(hostPermitido(undefined, 4173), false);
  assert.equal(hostPermitido("127.0.0.1.evil.example", 4173), false);
});

test("originPermitida: ausente ok, externa não", () => {
  assert.equal(originPermitida(undefined, 4173), true);
  assert.equal(originPermitida("http://127.0.0.1:4173", 4173), true);
  assert.equal(originPermitida("https://evil.example", 4173), false);
  assert.equal(originPermitida("null", 4173), false);
});

test("caminhoConfinado: irmão com mesmo prefixo não passa", () => {
  const raiz = "/tmp/consignado-vivo";
  assert.equal(caminhoConfinado(raiz, "/index.html"), "/tmp/consignado-vivo/index.html");
  assert.equal(caminhoConfinado(raiz, "/../consignado-vivo-qualquer/segredo.txt"), null);
  assert.equal(caminhoConfinado(raiz, "/../../etc/passwd"), null);
  assert.equal(caminhoConfinado(raiz, "/%2e%2e/consignado-vivo-x/a.txt"), null);
});

test("servidor responde 403 para Host externo e 200 para loopback", async () => {
  const raiz = mkdtempSync(join(tmpdir(), "consignado-serve-"));
  writeFileSync(join(raiz, "index.html"), "ok");
  const servidor = criarServidor(raiz, 0);
  await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
  const porta = servidor.address().port;
  try {
    // Recria com a porta real para a trava de Host conferir a porta.
    const { request } = await import("node:http");
    const pedir = (headers) =>
      new Promise((resolve, reject) => {
        const req = request({ host: "127.0.0.1", port: porta, path: "/", headers }, (res) => {
          res.resume();
          res.on("end", () => resolve(res.statusCode));
        });
        req.on("error", reject);
        req.end();
      });
    assert.equal(await pedir({ host: "evil.example" }), 403);
    assert.equal(await pedir({ host: `127.0.0.1:${porta}`, origin: "https://evil.example" }), 403);
  } finally {
    servidor.close();
  }
  const servidor2 = criarServidor(raiz, porta);
  await new Promise((r) => servidor2.listen(porta, "127.0.0.1", r));
  try {
    const resp = await fetch(`http://127.0.0.1:${porta}/`);
    assert.equal(resp.status, 200);
    assert.equal(await resp.text(), "ok");
  } finally {
    servidor2.close();
  }
});

test("caminhoRealConfinado: symlink para fora e dotfile nao sao servidos", () => {
  const raiz = mkdtempSync(join(tmpdir(), "consignado-real-"));
  const fora = mkdtempSync(join(tmpdir(), "consignado-fora-"));
  writeFileSync(join(fora, "segredo.txt"), "segredo");
  writeFileSync(join(raiz, "index.html"), "ok");
  symlinkSync(join(fora, "segredo.txt"), join(raiz, "atalho.txt"));
  mkdirSync(join(raiz, ".git"));
  writeFileSync(join(raiz, ".git", "config"), "segredo");
  mkdirSync(join(raiz, ".well-known"));
  writeFileSync(join(raiz, ".well-known", "security.txt"), "ok");
  assert.equal(caminhoRealConfinado(raiz, "/atalho.txt"), null);
  assert.equal(caminhoRealConfinado(raiz, "/.git/config"), null);
  assert.ok(caminhoRealConfinado(raiz, "/index.html"));
  assert.ok(caminhoRealConfinado(raiz, "/.well-known/security.txt"));
});
