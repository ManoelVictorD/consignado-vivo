// visual-check.mjs — regressão visual em 3 viewports (desktop, tablet,
// celular): captura screenshot de cada um e reprova se houver rolagem
// horizontal, rótulo de gráfico sobreposto/cortado ou elemento-chave
// fora da tela. Os screenshots vão para o diretório dado (artefato no
// CI) para leitura humana — gate mecânico + olho, nunca só um deles.
// Uso: node scripts/visual-check.mjs [--url URL] [--saida DIR]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { abrirNavegador } from "./navegador.mjs";

const arg = (nome, padrao) => (process.argv.includes(nome)
  ? process.argv[process.argv.indexOf(nome) + 1] : padrao);
const url = arg("--url", "http://127.0.0.1:4173/");
const saida = arg("--saida", "/tmp/consignado-vivo-visual");
mkdirSync(saida, { recursive: true });

const VIEWPORTS = [
  { nome: "desktop", width: 1440, height: 1000 },
  { nome: "tablet", width: 834, height: 1112 },
  { nome: "celular", width: 390, height: 844 },
];

const browser = await abrirNavegador();
const falhas = [];
try {
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({ viewport: vp });
    await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
    await page.waitForTimeout(400);
    const problemas = await page.evaluate(() => {
      const achados = [];
      const doc = document.documentElement;
      if (doc.scrollWidth > window.innerWidth + 1) {
        achados.push(`rolagem horizontal: ${doc.scrollWidth}px > ${window.innerWidth}px`);
      }
      // Rótulo/valor do termômetro nunca sobrepõe o trilho nem sai da tela.
      for (const termo of document.querySelectorAll(".termo")) {
        const trilho = termo.querySelector(".termo-trilho").getBoundingClientRect();
        const valor = termo.querySelector(".termo-valor").getBoundingClientRect();
        const tipo = termo.querySelector(".termo-tipo").getBoundingClientRect();
        const sobrepoe = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        if (sobrepoe(valor, trilho)) achados.push("valor do termômetro sobrepõe a barra");
        if (sobrepoe(tipo, trilho)) achados.push("rótulo do termômetro sobrepõe a barra");
        for (const [nome, r] of [["valor", valor], ["rótulo", tipo]]) {
          if (r.left < 0 || r.right > window.innerWidth + 1) {
            achados.push(`${nome} do termômetro cortado na horizontal`);
          }
          if (r.width === 0 || r.height === 0) achados.push(`${nome} do termômetro invisível`);
        }
      }
      for (const seletor of ["#kpis", "#termometro", "#sim-resultado", "#tabela-cenarios"]) {
        const no = document.querySelector(seletor);
        if (!no || no.getBoundingClientRect().height === 0) achados.push(`${seletor} não renderizou`);
      }
      return achados;
    });
    for (const p of problemas) falhas.push(`${vp.nome}: ${p}`);
    await page.screenshot({ path: join(saida, `${vp.nome}-topo.png`) });
    await page.locator("#simulador").scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(saida, `${vp.nome}-simulador.png`) });
    await page.close();
    console.log(`visual ${vp.nome} (${vp.width}x${vp.height}): ${problemas.length} problema(s); screenshots em ${saida}`);
  }
} finally {
  await browser.close();
}
if (falhas.length) {
  console.error("FALHA visual:\n" + falhas.map((f) => `  - ${f}`).join("\n"));
  process.exit(1);
}
console.log("OK visual: 3 viewports sem rolagem horizontal nem rótulo sobreposto/cortado.");
