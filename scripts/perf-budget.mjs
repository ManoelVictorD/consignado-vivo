// perf-budget.mjs — orçamento de bytes da UI (scripts/perf-budget.json).
// Budget = medido no nascimento + folga registrada (ratchet); estouro
// reprova. Performance budget real no CI, não menção em documento.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(readFileSync(join(raiz, "scripts", "perf-budget.json"), "utf8"));
function bytes(p) {
  const st = statSync(p);
  if (st.isFile()) return st.size;
  return readdirSync(p).reduce((s, n) => s + bytes(join(p, n)), 0);
}
let total = 0;
for (const rel of cfg.paths) {
  const b = bytes(join(raiz, rel));
  console.log(`${rel}: ${b} bytes`);
  total += b;
}
console.log(`total ${total} bytes; budget ${cfg.maxBytes} bytes (${cfg.nota})`);
if (total > cfg.maxBytes) {
  console.error("PERF BUDGET ESTOURADO");
  process.exit(1);
}
console.log("OK: dentro do orçamento de performance.");
