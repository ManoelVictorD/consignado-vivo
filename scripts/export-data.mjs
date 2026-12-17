// export-data.mjs — gera data/ a partir de src/ (fonte única):
// contexto oficial (KPIs + taxas), exemplo de simulação e modelo CSV.
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  gerarCsvSimulacao, gerarResumoTexto, simularPortabilidade,
  validarKpis, validarTaxas,
} from "../src/analytics.mjs";
import { AVISO, FRESCOR, KPIS, PADRAO, TAXAS } from "../src/data.mjs";

const problemas = [...validarKpis(KPIS), ...validarTaxas(TAXAS)];
if (problemas.length) {
  console.error("Dados inválidos:\n" + problemas.join("\n"));
  process.exit(1);
}
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(raiz, "data"), { recursive: true });
const contexto = { frescor: FRESCOR, kpis: KPIS, taxas: TAXAS };
writeFileSync(join(raiz, "data", "contexto-oficial.json"), JSON.stringify(contexto, null, 2) + "\n", "utf8");
const sim = simularPortabilidade(PADRAO);
writeFileSync(join(raiz, "data", "simulacao-exemplo.csv"), gerarCsvSimulacao(sim), "utf8");
writeFileSync(join(raiz, "data", "simulacao-exemplo.txt"), gerarResumoTexto(sim, AVISO) + "\n", "utf8");
const modelo = [
  "apelido;saldo;meses;taxa_atual",
  "Banco A;10000;24;3,48",
  "Banco B;5500,50;18;3,10",
].join("\n") + "\n";
writeFileSync(join(raiz, "data", "modelo-contratos.csv"), modelo, "utf8");
console.log("data/contexto-oficial.json, data/simulacao-exemplo.csv/.txt e data/modelo-contratos.csv gerados.");
