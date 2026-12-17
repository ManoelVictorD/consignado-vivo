// data.mjs — dados oficiais do Crédito do Trabalhador (consignado CLT)
// com fonte e data em cada número. Fonte única: o painel, os testes e o
// exportador leem daqui; data/ é gerado a partir deste arquivo.
//
// Origem: balanço do Ministério do Trabalho e Emprego (MTE) de
// 01/12/2026, registrado na análise de mercado de 15/12/2026. Nenhum
// número sem fonte; recorte regional NÃO é exibido porque o balanço
// citado não traz quebra por região — omitir é mais honesto que estimar.

export const FONTE_MTE = Object.freeze({
  nome: "Ministério do Trabalho e Emprego (MTE) — balanço do Crédito do Trabalhador",
  data: "01/12/2026",
  periodo: "março/2025 a novembro/2026",
});

// Frescor (A85): validade declarada; o teste de frescor reprova quando o
// dado passa do teto sem revisão da fonte.
export const FRESCOR = Object.freeze({
  coletadoEm: "2026-12-17",
  validadeDias: 120,
  revisarAte: "2027-04-16",
});

// KPIs do programa. Todo item carrega fonte + data (validado em
// analytics.mjs).
export const KPIS = Object.freeze([
  {
    id: "volume-total",
    rotulo: "Emprestado desde março/2025",
    valor: "mais de R$ 200 bilhões",
    detalhe: "Volume acumulado do Crédito do Trabalhador desde o início do programa.",
    fonte: FONTE_MTE.nome,
    dataFonte: FONTE_MTE.data,
  },
  {
    id: "trabalhadores-total",
    rotulo: "Trabalhadores atendidos",
    valor: "16,2 milhões",
    detalhe: "Trabalhadores com pelo menos um contrato desde março/2025.",
    fonte: FONTE_MTE.nome,
    dataFonte: FONTE_MTE.data,
  },
  {
    id: "contratos-total",
    rotulo: "Contratos firmados",
    valor: "62,1 milhões",
    detalhe: "Contratos assinados desde março/2025, incluindo já quitados.",
    fonte: FONTE_MTE.nome,
    dataFonte: FONTE_MTE.data,
  },
  {
    id: "carteira-ativa",
    rotulo: "Carteira ativa hoje",
    valor: "R$ 135,1 bilhões",
    detalhe: "Saldo em aberto: 10,1 milhões de trabalhadores e 26,8 milhões de contratos ativos.",
    fonte: FONTE_MTE.nome,
    dataFonte: FONTE_MTE.data,
  },
  {
    id: "inadimplencia",
    rotulo: "Inadimplência do consignado privado",
    valor: "10,80%",
    detalhe: "Parcela em atraso em outubro/2026 — parte relevante entre quem continua empregado, sinal de falha de desconto/repasse na folha.",
    fonte: "Consignado privado (dado de outubro/2026 registrado na análise de mercado de 15/12/2026)",
    dataFonte: "outubro/2026",
  },
]);

// Taxas médias por tipo de operação (% ao mês) — o termômetro do painel.
export const TAXAS = Object.freeze([
  {
    id: "media",
    tipo: "Taxa média dos contratos ativos",
    taxaMes: 3.48,
    leitura: "O que o trabalhador paga, em média, no contrato que já tem.",
    fonte: FONTE_MTE.nome,
    dataFonte: FONTE_MTE.data,
  },
  {
    id: "portabilidade",
    tipo: "Portabilidade (trocar de banco)",
    taxaMes: 2.74,
    leitura: "Taxa média de quem levou o contrato para outra instituição.",
    fonte: FONTE_MTE.nome,
    dataFonte: FONTE_MTE.data,
  },
  {
    id: "garantia",
    tipo: "Operação com garantia",
    taxaMes: 1.93,
    leitura: "Taxa média quando há garantia vinculada à operação.",
    fonte: FONTE_MTE.nome,
    dataFonte: FONTE_MTE.data,
  },
]);

// Padrão do simulador: o exemplo da dor (R$ 10 mil em 24 meses saindo da
// taxa média para a de portabilidade).
export const PADRAO = Object.freeze({
  saldo: 10000,
  meses: 24,
  taxaAtual: 3.48,
  taxaNova: 2.74,
});

// Limites do simulador (validação e estados extremos).
export const LIMITES = Object.freeze({
  saldoMin: 100,
  saldoMax: 1000000,
  mesesMin: 1,
  mesesMax: 96,
  taxaMin: 0,
  taxaMax: 20,
});

export const AVISO =
  "Simulação educativa: não é proposta de crédito, não garante aprovação nem taxa. " +
  "A taxa real depende da instituição, do seu vínculo e da análise de crédito. " +
  "Confira o Custo Efetivo Total (CET) antes de assinar qualquer portabilidade.";
