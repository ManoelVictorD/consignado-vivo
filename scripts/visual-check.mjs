// visual-check.mjs — regressão visual em 3 viewports (desktop, tablet,
// celular): screenshot do topo comparado pixel a pixel (pixelmatch)
// com a baseline versionada em tests/visual-baselines/, e reprova se
// houver rolagem horizontal, rótulo de gráfico sobreposto/cortado ou
// elemento-chave fora da tela. Os screenshots vão para o diretório
// dado (artefato no CI) para leitura humana — gate mecânico + olho,
// nunca só um deles. Atualizar baseline (só com revisão visual
// registrada): node scripts/visual-check.mjs --atualizar-baselines
// Uso: node scripts/visual-check.mjs [--url URL] [--saida DIR]
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { abrirNavegador } from "./navegador.mjs";

const BASELINES = join(dirname(fileURLToPath(import.meta.url)), "..",
  "tests", "visual-baselines");
const ATUALIZAR = process.argv.includes("--atualizar-baselines");
// Tolerância 2%: antialiasing de fonte entre Chromium local e Chrome
// do CI (hinting/LCD desligados no navegador.mjs); quebra de layout
// real passa muito disso e o gate de bounding boxes é exato.
// Baselines geradas no ambiente do CI (fonte do runner difere da
// local: diff medido localmente até 11,4% só por fonte). Teto de 2%
// no CI; local, teto de fonte medido + margem.
const MAX_DIFF_RATIO = process.env.CI ? 0.02 : 0.13;

const arg = (nome, padrao) => (process.argv.includes(nome)
  ? process.argv[process.argv.indexOf(nome) + 1] : padrao);
const url = arg("--url", "http://127.0.0.1:4173/");
// Saída sempre em diretório temporário privado criado com mkdtemp
// (nome aleatório, modo 0700): caminho previsível em /tmp permitiria
// ataque de symlink por outro usuário local (CodeQL
// js/insecure-temporary-file). Com --saida, o diretório informado é
// validado (nunca symlink) e os arquivos vão para uma subpasta
// mkdtemp dentro dele; sem --saida, mkdtemp direto no tmpdir.
function prepararSaida(informada) {
  if (!informada) return mkdtempSync(join(tmpdir(), "consignado-vivo-visual-"));
  const base = resolve(informada);
  if (existsSync(base)) {
    const info = lstatSync(base);
    if (info.isSymbolicLink() || !info.isDirectory()) {
      throw new Error(`--saida não é um diretório válido: ${base}`);
    }
  } else {
    mkdirSync(base, { recursive: true, mode: 0o700 });
  }
  return mkdtempSync(join(base, "run-"));
}
const saida = prepararSaida(arg("--saida", undefined));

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
    // Barra de rolagem difere entre Chromium local e Chrome do CI.
    await page.evaluate(() => {
      const estilo = document.createElement("style");
      estilo.textContent = "::-webkit-scrollbar{display:none!important}html{scrollbar-width:none!important}";
      document.head.append(estilo);
    });
    await page.waitForTimeout(150);
    const foto = await page.screenshot({ path: join(saida, `${vp.nome}-topo.png`) });
    mkdirSync(BASELINES, { recursive: true });
    const baselinePath = join(BASELINES, `${vp.nome}.png`);
    if (ATUALIZAR || !existsSync(baselinePath)) {
      writeFileSync(baselinePath, foto);
      console.log(`baseline visual ${vp.nome} ${ATUALIZAR ? "atualizada" : "criada"}`);
    } else {
      const atual = PNG.sync.read(foto);
      const base = PNG.sync.read(readFileSync(baselinePath));
      if (atual.width !== base.width || atual.height !== base.height) {
        falhas.push(`${vp.nome}: tamanho divergiu da baseline (${atual.width}x${atual.height} vs ${base.width}x${base.height})`);
      } else {
        const diff = new PNG({ width: atual.width, height: atual.height });
        const diferentes = pixelmatch(base.data, atual.data, diff.data,
          atual.width, atual.height, { threshold: 0.1 });
        const ratio = diferentes / (atual.width * atual.height);
        console.log(`regressão visual ${vp.nome}: ${(ratio * 100).toFixed(3)}% de pixels diferentes (teto ${MAX_DIFF_RATIO * 100}%)`);
        if (ratio > MAX_DIFF_RATIO) {
          writeFileSync(join(saida, `${vp.nome}-diff.png`), PNG.sync.write(diff));
          falhas.push(`${vp.nome}: regressão visual de ${(ratio * 100).toFixed(2)}% acima do teto`);
        }
      }
    }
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
console.log("OK visual: 3 viewports sem rolagem horizontal, sem rótulo sobreposto/cortado e dentro da baseline pixelmatch.");
