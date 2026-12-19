// app.mjs — interface. Sem HTML injetado: textContent + createElement.
import {
  cenarios, formatarBRL, formatarPct, fracaoTermometro, gerarCsvSimulacao,
  gerarResumoTexto, simularPortabilidade, taxaAnualEfetiva, validarSimulacao,
} from "./analytics.mjs";
import { AVISO, FONTE_MTE, KPIS, PADRAO, TAXAS } from "./data.mjs";
import { analisarContratosCsv } from "./pipeline.mjs";
import { montarCarregando, linhaVazia } from "./estados.mjs";

// Frame-buster (Pages não permite header frame-ancestors; A39/A7).
if (window.top !== window.self) {
  try { window.top.location.href = window.self.location.href; } catch { /* cross-origin: segue */ }
}

/** @returns {HTMLElement & HTMLInputElement} */
const $ = (id) => /** @type {any} */ (document.getElementById(id));
function el(tag, classe, texto) {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto !== undefined) no.textContent = texto;
  return no;
}

// --- KPIs oficiais -------------------------------------------------------
const kpis = $("kpis");
kpis.replaceChildren(); // cartoes pre-renderizados no HTML (CLS); troca na mesma tarefa, sem pintura intermediaria
for (const k of KPIS) {
  const card = el("article", "kpi");
  card.append(
    el("div", "kpi-valor", k.valor),
    el("div", "kpi-rotulo", k.rotulo),
    el("p", "kpi-detalhe", k.detalhe),
    el("p", "kpi-fonte", `Fonte: ${k.fonte} · ${k.dataFonte}`),
  );
  kpis.append(card);
}
$("hero-fonte").textContent =
  `Fonte dos números do programa: ${FONTE_MTE.nome}, ${FONTE_MTE.data} (período: ${FONTE_MTE.periodo}).`;

// --- Termômetro de taxa ---------------------------------------------------
const teto = Math.max(...TAXAS.map((t) => t.taxaMes)) * 1.15;
const termometro = $("termometro");
for (const t of TAXAS) {
  const linha = el("div", "termo");
  linha.dataset.id = t.id;
  const texto = el("div");
  texto.append(el("div", "termo-tipo", t.tipo), el("p", "termo-leitura", t.leitura));
  const trilho = el("div", "termo-trilho");
  trilho.setAttribute("role", "img");
  trilho.setAttribute("aria-label", `${t.tipo}: ${formatarPct(t.taxaMes)} ao mês`);
  const barra = el("div", "termo-barra");
  barra.style.width = `${(fracaoTermometro(t.taxaMes, teto) * 100).toFixed(1)}%`;
  trilho.append(barra);
  const valor = el("div", "termo-valor", formatarPct(t.taxaMes));
  valor.append(el("small", null, `ao mês · fonte MTE ${t.dataFonte}`));
  linha.append(texto, trilho, valor);
  termometro.append(linha);
}

// --- Simulador -------------------------------------------------------------
const campos = {
  saldo: $("in-saldo"), meses: $("in-meses"),
  taxaAtual: $("in-taxa-atual"), taxaNova: $("in-taxa-nova"),
};
campos.saldo.value = String(PADRAO.saldo);
campos.meses.value = String(PADRAO.meses);
campos.taxaAtual.value = String(PADRAO.taxaAtual);
campos.taxaNova.value = String(PADRAO.taxaNova);
$("aviso").textContent = AVISO;

let simulacaoAtual = null;

function lerEntrada() {
  return {
    saldo: Number(campos.saldo.value),
    meses: Number(campos.meses.value),
    taxaAtual: Number(campos.taxaAtual.value),
    taxaNova: Number(campos.taxaNova.value),
  };
}

function renderizarSimulacao() {
  const entrada = lerEntrada();
  const erro = $("sim-erro");
  const caixa = $("sim-resultado");
  const erros = validarSimulacao(entrada);
  caixa.replaceChildren();
  if (erros.length) {
    simulacaoAtual = null;
    erro.textContent = erros.join(" ");
    erro.hidden = false;
    renderizarCenarios(null);
    return;
  }
  erro.hidden = true;
  const sim = simularPortabilidade(entrada);
  simulacaoAtual = sim;

  const faixa = el("div", "economia");
  if (sim.valeAPena) {
    faixa.append(
      el("span", "rotulo", "Você economizaria"),
      el("span", "grande", formatarBRL(sim.economiaTotal)),
      el("span", "rotulo", `no total (${formatarBRL(sim.economiaMensal)} por mês)`),
    );
  } else if (sim.economiaTotal === 0) {
    faixa.append(el("span", "rotulo", "Taxas iguais: a troca não muda a parcela."));
  } else {
    faixa.append(
      el("span", "rotulo", "Atenção: nessa taxa nova você pagaria"),
      el("span", "grande", formatarBRL(-sim.economiaTotal)),
      el("span", "rotulo", "a mais no total. Não vale trocar."),
    );
  }
  caixa.append(faixa);

  const parcelas = el("div", "parcelas");
  for (const [titulo, taxa, parcela, juros, total] of [
    ["Ficando na taxa atual", sim.taxaAtual, sim.parcelaAtual, sim.jurosAtual, sim.totalAtual],
    ["Portando para a taxa nova", sim.taxaNova, sim.parcelaNova, sim.jurosNovo, sim.totalNovo],
  ]) {
    const card = el("article", "parcela");
    card.append(
      el("p", null, `${titulo} (${formatarPct(taxa)} a.m. · ${formatarPct(taxaAnualEfetiva(taxa))} a.a. efetiva)`),
      el("div", "valor", `${formatarBRL(parcela)}/mês`),
      el("p", null, `Juros no período: ${formatarBRL(juros)}`),
      el("p", null, `Total pago em ${sim.meses} meses: ${formatarBRL(total)}`),
    );
    parcelas.append(card);
  }
  caixa.append(parcelas);
  renderizarCenarios(sim);
}

function renderizarCenarios(sim) {
  const corpo = $("tabela-cenarios").querySelector("tbody");
  corpo.replaceChildren();
  if (!sim) {
    corpo.append(linhaVazia(document, 6, "Nenhum cenário para mostrar.",
      "Corrija os valores do simulador para ver os cenários."));
    return;
  }
  for (const c of cenarios(sim.saldo, sim.meses, TAXAS)) {
    const tr = el("tr");
    for (const texto of [
      c.tipo, formatarPct(c.taxaMes), formatarPct(taxaAnualEfetiva(c.taxaMes)),
      formatarBRL(c.parcela), formatarBRL(c.juros), formatarBRL(c.total),
    ]) tr.append(el("td", null, texto));
    corpo.append(tr);
  }
}

for (const campo of Object.values(campos)) campo.addEventListener("input", renderizarSimulacao);
/** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll(".preset")).forEach((botao) => {
  botao.addEventListener("click", () => {
    campos.taxaNova.value = botao.dataset.taxa;
    renderizarSimulacao();
  });
});
$("form-sim").addEventListener("submit", (evento) => evento.preventDefault());
renderizarSimulacao();
$("sim-resultado").setAttribute("aria-busy", "false");

// --- Exportações ------------------------------------------------------------
$("btn-copiar").addEventListener("click", async () => {
  const status = $("acao-status");
  if (!simulacaoAtual) { status.textContent = "Corrija a simulação antes de copiar."; return; }
  try {
    await navigator.clipboard.writeText(gerarResumoTexto(simulacaoAtual, AVISO));
    status.textContent = "Resumo copiado.";
  } catch {
    status.textContent = "Não foi possível copiar neste navegador.";
  }
});
$("btn-csv").addEventListener("click", () => {
  const status = $("acao-status");
  if (!simulacaoAtual) { status.textContent = "Corrija a simulação antes de baixar."; return; }
  const blob = new Blob([gerarCsvSimulacao(simulacaoAtual)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = el("a");
  a.href = url;
  a.download = "consignado-vivo-simulacao.csv";
  a.click();
  URL.revokeObjectURL(url);
  status.textContent = "CSV baixado.";
});

// --- Contratos via CSV -------------------------------------------------------
function analisarContratos(texto) {
  const status = $("csv-status");
  const corpo = $("tabela-contratos").querySelector("tbody");
  const taxaNova = Number(campos.taxaNova.value);
  // Taxa/linha inválida: erro tratado, nunca exceção (17/12, 2.1).
  const { linhas, rejeitadas, erro, economiaTotal } = analisarContratosCsv(texto, taxaNova);
  corpo.replaceChildren();
  if (erro) {
    status.textContent = `Importação recusada: ${erro}.`;
    corpo.append(linhaVazia(document, 7, "Nenhum contrato analisado.",
      "Confira o CSV e a taxa nova do simulador e tente de novo."));
    return;
  }
  for (const { contrato: c, sim } of linhas) {
    const tr = el("tr");
    for (const textoCelula of [
      c.apelido, formatarBRL(c.saldo), String(c.meses), formatarPct(c.taxaAtual),
      formatarBRL(sim.parcelaAtual), formatarBRL(sim.parcelaNova), formatarBRL(sim.economiaTotal),
    ]) tr.append(el("td", null, textoCelula));
    corpo.append(tr);
  }
  if (!linhas.length) {
    corpo.append(linhaVazia(document, 7, "Nenhum contrato válido no CSV.",
      "Confira o cabeçalho apelido;saldo;meses;taxa_atual e tente de novo."));
  }
  const rejeitadasTxt = rejeitadas.length
    ? ` ${rejeitadas.length} linha(s) rejeitada(s): ${rejeitadas.map((r) => `linha ${r.numero} (${r.motivo})`).join("; ")}.`
    : "";
  status.textContent = linhas.length
    ? `${linhas.length} contrato(s) analisado(s) na taxa nova de ${formatarPct(taxaNova)} a.m.; economia total ${formatarBRL(economiaTotal)}.${rejeitadasTxt}`
    : `Nenhum contrato válido.${rejeitadasTxt}`;
}
$("btn-importar").addEventListener("click", () => analisarContratos($("csv-texto").value));
$("csv-arquivo").addEventListener("change", async (evento) => {
  const arquivo = /** @type {HTMLInputElement} */ (evento.target).files?.[0];
  if (!arquivo) return;
  if (arquivo.size > 1_000_000) {
    $("csv-status").textContent = "Importação recusada: arquivo acima do teto de 1 MB.";
    return;
  }
  const corpo = $("tabela-contratos").querySelector("tbody");
  const tr = el("tr");
  const td = el("td");
  td.colSpan = 7;
  td.append(montarCarregando(document, "Carregando contratos do arquivo…"));
  tr.append(td);
  corpo.replaceChildren(tr);
  $("tabela-contratos").setAttribute("aria-busy", "true");
  try {
    const texto = await arquivo.text();
    analisarContratos(texto);
  } catch {
    $("csv-status").textContent = "Não foi possível ler o arquivo. Confira o CSV e tente de novo.";
  } finally {
    $("tabela-contratos").setAttribute("aria-busy", "false");
  }
});

// --- Checklist e fontes -------------------------------------------------------
// Checklist derivado da fonte única (TAXAS/FONTE_MTE): nenhum número
// duplicado à mão nem regra afirmada sem citação (auditoria 17/12, 2.4).
const taxaPortabilidade = TAXAS.find((x) => x.id === "portabilidade");
const taxaGarantia = TAXAS.find((x) => x.id === "garantia");
const ITENS_CHECKLIST = [
  "Peça o saldo devedor atualizado e o CET (Custo Efetivo Total) por escrito nas duas instituições.",
  `Compare a taxa nova com as médias oficiais: portabilidade ${formatarPct(taxaPortabilidade.taxaMes)} a.m. e com garantia ${formatarPct(taxaGarantia.taxaMes)} a.m. (MTE, ${FONTE_MTE.data}).`,
  "Confira se o prazo novo não alonga a dívida: parcela menor com prazo maior pode sair mais caro no total.",
  "Verifique se há seguro, tarifa ou produto embutido na proposta nova.",
  "Confirme no contracheque o desconto em folha e a margem consignável do seu contrato, e guarde o comprovante de quitação do contrato antigo.",
  "Desconfie de proposta por WhatsApp pedindo pagamento antecipado: portabilidade não cobra taxa do trabalhador para acontecer.",
];
const lista = $("checklist");
for (const item of ITENS_CHECKLIST) {
  const li = el("li");
  const rotulo = el("label");
  const caixa = el("input");
  caixa.type = "checkbox";
  rotulo.append(caixa, el("span", null, item));
  li.append(rotulo);
  lista.append(li);
}
$("fontes").textContent =
  `Fontes: ${FONTE_MTE.nome}, ${FONTE_MTE.data} (fonte primária oficial: ${FONTE_MTE.url}); ` +
  "inadimplência do consignado privado de outubro/2026 é registro secundário, sem divulgação primária localizada nesta curadoria. " +
  "Dados revisados em 17/12/2026, validade até 31/01/2027; recorte regional omitido por não constar no balanço citado. " + AVISO;
