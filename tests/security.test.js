import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const existe = (p) => existsSync(new URL(`../${p}`, import.meta.url));

test("CSP via meta sem frame-ancestors (A39) e sem inline", () => {
  const html = ler("index.html");
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /script-src 'self'/);
  assert.match(html, /connect-src 'none'/);
  const csp = html.match(/Content-Security-Policy" content="([^"]+)"/)?.[1] ?? "";
  assert.ok(csp && !csp.includes("frame-ancestors"), "frame-ancestors na meta CSP gera mensagem no console");
  assert.ok(!/<script(?![^>]*src=)/.test(html), "script inline proibido");
  assert.ok(!/style="/.test(html), "style inline proibido");
});

test("app sem innerHTML/eval/document.write (XSS)", () => {
  const app = ler("src/app.mjs");
  for (const proibido of ["innerHTML", "eval(", "document.write", "insertAdjacentHTML"]) {
    assert.ok(!app.includes(proibido), `proibido: ${proibido}`);
  }
});

test("gitleaks estende o padrão (A51), sem allowlist", () => {
  const cfg = ler(".gitleaks.toml");
  assert.match(cfg, /\[extend\][\s\S]*useDefault\s*=\s*true/);
  assert.ok(!cfg.includes("[[allowlists]]"));
});

test("placeholder de teste só em pedaços, nunca URI literal (regra 40)", () => {
  // URI montada em pedaços de propósito: o literal completo nunca
  // entra no repositório (TruffleHog escaneia o histórico).
  const esquema = "post" + "gres" + "ql";
  const literal = `${esquema}://`;
  for (const arquivo of ["src/app.mjs", "src/data.mjs", "src/analytics.mjs", "src/pipeline.mjs", "index.html", "README.md"]) {
    assert.ok(!ler(arquivo).includes(literal), `URI literal em ${arquivo}`);
  }
});

test("canary A49 plantada em README+THREAT-MODEL", () => {
  for (const arquivo of ["README.md", "THREAT-MODEL.md"]) {
    const texto = ler(arquivo);
    assert.match(texto, /canary/i, arquivo);
    const plantada = /(^|[\s(])https:\/\/(?:[a-z0-9-]+\.)?canarytokens\.(com|org)\//m.test(texto);
    const ressalva = /NÃO plantada|não está plantada/i.test(texto);
    assert.ok(plantada || ressalva, `${arquivo}: nem URL https do canário nem ressalva`);
  }
  // Trava estrita: ressalva no texto NÃO faz o workflow passar.
  const trava = ler(".github/workflows/canary-trava.yml");
  assert.ok(!trava.includes("::warning::"), "canary-trava não pode aceitar ressalva com warning");
  assert.match(trava, /exit 1/);
});

test("nascimento: CODEOWNERS A70, INCIDENT-RESPONSE, MATRIZ-TESTES A65", () => {
  assert.ok(existe(".github/CODEOWNERS"));
  const owners = ler(".github/CODEOWNERS");
  for (const pasta of ["/.github/workflows/", "/.claude/", "/.gemini/", "/.cursor/", "/.vscode/"]) {
    assert.ok(owners.includes(pasta), `CODEOWNERS sem ${pasta}`);
  }
  assert.ok(existe("INCIDENT-RESPONSE.md"));
  assert.ok(existe("docs/MATRIZ-TESTES.md"));
  assert.match(ler("README.md"), /MATRIZ-TESTES/);
});

test("THREAT-MODEL cobre A57–A64", () => {
  const tm = ler("THREAT-MODEL.md");
  for (const item of ["A57", "A58", "A59", "A60", "A61", "A62", "A63", "A64"]) {
    assert.ok(tm.includes(item), `THREAT-MODEL sem ${item}`);
  }
});

test("workflows: timeout em todo job, permissões mínimas, actions por SHA", () => {
  const dir = new URL("../.github/workflows/", import.meta.url);
  for (const nome of readdirSync(dir).filter((n) => n.endsWith(".yml"))) {
    const yml = readFileSync(new URL(nome, dir), "utf8");
    assert.match(yml, /permissions:/, `${nome} sem permissions`);
    const jobs = (yml.match(/^ {2}[a-z][a-z0-9-]*:\n {4}(name|runs-on|permissions|if|needs|environment)/gm) ?? []).length;
    const timeouts = (yml.match(/timeout-minutes:/g) ?? []).length;
    assert.ok(timeouts >= 1, `${nome} sem timeout-minutes`);
    assert.ok(timeouts >= jobs - 0, `${nome}: ${timeouts} timeouts para ~${jobs} jobs`);
    for (const linha of yml.split("\n").filter((l) => /^\s*-?\s*uses:/.test(l))) {
      assert.match(linha, /@[0-9a-f]{40}\b/, `${nome}: action sem SHA: ${linha.trim()}`);
    }
    assert.ok(!yml.includes("pull_request_target"), `${nome} com pull_request_target`);
  }
});

test("TruffleHog sem --fail repetido (A42)", () => {
  const yml = ler(".github/workflows/secret-scan.yml");
  assert.match(yml, /--results=verified,unknown/);
  assert.ok(!/extra_args:.*--fail/.test(yml));
});

test("Dependabot com cooldown e ecossistemas npm+actions", () => {
  const yml = ler(".github/dependabot.yml");
  assert.match(yml, /cooldown:/);
  assert.match(yml, /package-ecosystem: npm/);
  assert.match(yml, /package-ecosystem: github-actions/);
});

test("actions.lock tem workflows: e dependencies: (canary-trava incluída)", () => {
  const lock = ler(".github/workflows/actions.lock");
  assert.match(lock, /^workflows:/m);
  assert.match(lock, /^dependencies:/m);
  assert.ok(lock.includes("'.github/workflows/canary-trava.yml'"));
  assert.ok(lock.includes("'.github/workflows/uptime.yml': []"));
});

test("security.txt presente e apontando para este repo (A50)", () => {
  const txt = ler(".well-known/security.txt");
  assert.match(txt, /ManoelVictorD\/consignado-vivo/);
  assert.match(txt, /Expires:/);
});

test("zero resíduo do projeto-modelo", () => {
  const proibidos = ["cesta", "Cesta", "IPCA", "tomate", "cebola", "hortifruti", "Hortifruti"];
  for (const arquivo of ["index.html", "README.md", "src/data.mjs", "src/app.mjs", "package.json"]) {
    const texto = ler(arquivo);
    for (const p of proibidos) assert.ok(!texto.includes(p), `${p} em ${arquivo}`);
  }
});
