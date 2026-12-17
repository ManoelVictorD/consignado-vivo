// analytics.mjs — matemática financeira do consignado-vivo.
//
// Tabela Price (parcela fixa): PMT = P * i / (1 - (1 + i)^-n), com i a
// taxa mensal em fração e n o número de meses. Taxa zero é o limite
// P / n. Toda entrada é validada contra LIMITES; valor fora do limite
// ou não finito lança RangeError — a interface mostra o erro em texto,
// nunca um número silenciosamente errado.
import { LIMITES } from "./data.mjs";

function exigir(condicao, mensagem) {
  if (!condicao) throw new RangeError(mensagem);
}

export function validarSimulacao({ saldo, meses, taxaAtual, taxaNova }) {
  const erros = [];
  if (!Number.isFinite(saldo) || saldo < LIMITES.saldoMin || saldo > LIMITES.saldoMax) {
    erros.push(`Saldo devedor deve ficar entre ${formatarBRL(LIMITES.saldoMin)} e ${formatarBRL(LIMITES.saldoMax)}.`);
  }
  if (!Number.isInteger(meses) || meses < LIMITES.mesesMin || meses > LIMITES.mesesMax) {
    erros.push(`Prazo restante deve ser um número inteiro entre ${LIMITES.mesesMin} e ${LIMITES.mesesMax} meses.`);
  }
  for (const [nome, taxa] of [["Taxa atual", taxaAtual], ["Taxa nova", taxaNova]]) {
    if (!Number.isFinite(taxa) || taxa < LIMITES.taxaMin || taxa > LIMITES.taxaMax) {
      erros.push(`${nome} deve ficar entre ${LIMITES.taxaMin}% e ${LIMITES.taxaMax}% ao mês.`);
    }
  }
  return erros;
}

// Parcela mensal pela tabela Price. taxaMes em % ao mês (3.48 = 3,48%).
export function parcelaPrice(principal, taxaMes, meses) {
  exigir(Number.isFinite(principal) && principal > 0, "principal deve ser positivo");
  exigir(Number.isFinite(taxaMes) && taxaMes >= 0, "taxa não pode ser negativa");
  exigir(Number.isInteger(meses) && meses >= 1, "meses deve ser inteiro >= 1");
  const i = taxaMes / 100;
  if (i === 0) return principal / meses;
  return (principal * i) / (1 - Math.pow(1 + i, -meses));
}

export function totalPago(principal, taxaMes, meses) {
  return parcelaPrice(principal, taxaMes, meses) * meses;
}

export function totalJuros(principal, taxaMes, meses) {
  return totalPago(principal, taxaMes, meses) - principal;
}

// Taxa efetiva anual a partir da mensal (% ao mês → % ao ano).
export function taxaAnualEfetiva(taxaMes) {
  exigir(Number.isFinite(taxaMes) && taxaMes >= 0, "taxa não pode ser negativa");
  return (Math.pow(1 + taxaMes / 100, 12) - 1) * 100;
}

// Simulação de portabilidade mantendo saldo e prazo: compara ficar na
// taxa atual × trocar para a taxa nova. Economia negativa é reportada
// como está (trocar sairia mais caro) — nunca escondida.
export function simularPortabilidade(entrada) {
  const erros = validarSimulacao(entrada);
  exigir(erros.length === 0, erros.join(" "));
  const { saldo, meses, taxaAtual, taxaNova } = entrada;
  const parcelaAtual = parcelaPrice(saldo, taxaAtual, meses);
  const parcelaNova = parcelaPrice(saldo, taxaNova, meses);
  const jurosAtual = totalJuros(saldo, taxaAtual, meses);
  const jurosNovo = totalJuros(saldo, taxaNova, meses);
  return {
    saldo,
    meses,
    taxaAtual,
    taxaNova,
    parcelaAtual,
    parcelaNova,
    economiaMensal: parcelaAtual - parcelaNova,
    totalAtual: parcelaAtual * meses,
    totalNovo: parcelaNova * meses,
    jurosAtual,
    jurosNovo,
    economiaTotal: jurosAtual - jurosNovo,
    valeAPena: taxaNova < taxaAtual,
  };
}

// Cenários do painel: o mesmo saldo/prazo nas três taxas médias do MTE.
export function cenarios(saldo, meses, taxas) {
  return taxas.map((t) => ({
    id: t.id,
    tipo: t.tipo,
    taxaMes: t.taxaMes,
    parcela: parcelaPrice(saldo, t.taxaMes, meses),
    juros: totalJuros(saldo, t.taxaMes, meses),
    total: totalPago(saldo, t.taxaMes, meses),
  }));
}

// Fração 0..1 da barra do termômetro (escala linear até o teto dado).
export function fracaoTermometro(taxaMes, teto) {
  exigir(Number.isFinite(taxaMes) && taxaMes >= 0, "taxa não pode ser negativa");
  exigir(Number.isFinite(teto) && teto > 0, "teto deve ser positivo");
  return Math.min(1, taxaMes / teto);
}

const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export function formatarBRL(valor) {
  exigir(Number.isFinite(valor), "valor não finito");
  return BRL.format(valor);
}

export function formatarPct(valor, casas = 2) {
  exigir(Number.isFinite(valor), "valor não finito");
  return `${valor.toFixed(casas).replace(".", ",")}%`;
}

// Validação estrutural dos dados oficiais: nenhum número sem fonte/data.
export function validarKpis(kpis) {
  const problemas = [];
  const ids = new Set();
  for (const k of kpis) {
    if (!k.id || ids.has(k.id)) problemas.push(`KPI com id ausente/duplicado: ${k.id}`);
    ids.add(k.id);
    if (!k.rotulo || !k.valor) problemas.push(`KPI ${k.id} sem rótulo/valor`);
    if (!k.fonte || !k.dataFonte) problemas.push(`KPI ${k.id} sem fonte/data`);
  }
  return problemas;
}

export function validarTaxas(taxas) {
  const problemas = [];
  const ids = new Set();
  for (const t of taxas) {
    if (!t.id || ids.has(t.id)) problemas.push(`Taxa com id ausente/duplicado: ${t.id}`);
    ids.add(t.id);
    if (!Number.isFinite(t.taxaMes) || t.taxaMes <= 0 || t.taxaMes > LIMITES.taxaMax) {
      problemas.push(`Taxa ${t.id} fora da faixa plausível: ${t.taxaMes}`);
    }
    if (!t.fonte || !t.dataFonte) problemas.push(`Taxa ${t.id} sem fonte/data`);
  }
  return problemas;
}

// Exportações da simulação (texto e CSV com ; e vírgula decimal pt-BR).
export function gerarResumoTexto(sim, aviso) {
  const linhas = [
    "CONSIGNADO VIVO — simulação de portabilidade (tabela Price)",
    `Saldo devedor: ${formatarBRL(sim.saldo)} em ${sim.meses} meses`,
    `Taxa atual ${formatarPct(sim.taxaAtual)} a.m.: parcela ${formatarBRL(sim.parcelaAtual)}, juros ${formatarBRL(sim.jurosAtual)}`,
    `Taxa nova ${formatarPct(sim.taxaNova)} a.m.: parcela ${formatarBRL(sim.parcelaNova)}, juros ${formatarBRL(sim.jurosNovo)}`,
    `Economia: ${formatarBRL(sim.economiaMensal)} por mês, ${formatarBRL(sim.economiaTotal)} no total`,
    aviso,
  ];
  return linhas.join("\n");
}

function csvNumero(valor) {
  return valor.toFixed(2).replace(".", ",");
}

export function gerarCsvSimulacao(sim) {
  const linhas = [
    "cenario;taxa_mes_pct;parcela_brl;total_brl;juros_brl",
    `atual;${csvNumero(sim.taxaAtual)};${csvNumero(sim.parcelaAtual)};${csvNumero(sim.totalAtual)};${csvNumero(sim.jurosAtual)}`,
    `portabilidade;${csvNumero(sim.taxaNova)};${csvNumero(sim.parcelaNova)};${csvNumero(sim.totalNovo)};${csvNumero(sim.jurosNovo)}`,
    `economia;;${csvNumero(sim.economiaMensal)};${csvNumero(sim.economiaTotal)};${csvNumero(sim.economiaTotal)}`,
  ];
  return linhas.join("\n") + "\n";
}
