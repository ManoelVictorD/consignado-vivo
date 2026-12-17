// axe-check.mjs — acessibilidade real (axe-core) no navegador, sobre a
// página servida localmente. Falha com violação critical/serious;
// violações menores são listadas, nunca escondidas.
// Uso: node scripts/axe-check.mjs [--url http://127.0.0.1:4173/]
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { abrirNavegador } from "./navegador.mjs";

const url = process.argv.includes("--url")
  ? process.argv[process.argv.indexOf("--url") + 1]
  : "http://127.0.0.1:4173/";
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const axeFonte = readFileSync(join(raiz, "node_modules", "axe-core", "axe.min.js"), "utf8");

const browser = await abrirNavegador();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
  // Via CDP (evaluate), não <script> inline: a CSP script-src 'self'
  // da página bloquearia a injeção — e deve continuar bloqueando.
  await page.evaluate(axeFonte);
  const resultado = await page.evaluate(async () => window.axe.run(document));
  const graves = resultado.violations.filter((v) => ["critical", "serious"].includes(v.impact));
  for (const v of resultado.violations) {
    console.log(`axe [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nó(s))`);
  }
  if (graves.length) {
    console.error(`FALHA axe: ${graves.length} violação(ões) critical/serious.`);
    process.exit(1);
  }
  console.log(`OK axe: 0 violações critical/serious (${resultado.violations.length} menor(es) registrada(s)).`);
} finally {
  await browser.close();
}
