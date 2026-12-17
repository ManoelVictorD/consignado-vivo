// pipeline.mjs — ingestão defensiva de contratos do usuário (CSV local).
//
// Formato: apelido;saldo;meses;taxa_atual  (uma linha por contrato,
// cabeçalho opcional). Nada sai da máquina: o arquivo é lido no navegador
// ou pelo script local e nunca enviado a servidor algum. Limites duros
// de tamanho/linhas e validação por linha: linha inválida é rejeitada
// com motivo, nunca quebra a importação inteira nem vira número errado.
import { LIMITES } from "./data.mjs";
import { simularPortabilidade } from "./analytics.mjs";

export const MAX_BYTES_CSV = 1_000_000;
export const MAX_LINHAS_CSV = 500;
const MAX_APELIDO = 60;

// Número pt-BR ("10.000,50") ou simples ("10000.50"). Rejeita texto,
// notação científica e qualquer coisa ambígua.
export function parseNumeroBR(texto) {
  if (typeof texto !== "string") return null;
  const limpo = texto.trim().replace(/^R\$\s*/i, "");
  if (!/^-?\d{1,3}(\.\d{3})*(,\d+)?$|^-?\d+(,\d+)?$|^-?\d+\.\d+$/.test(limpo)) return null;
  let normalizado;
  if (limpo.includes(",")) {
    normalizado = limpo.replace(/\./g, "").replace(",", ".");
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(limpo)) {
    // Milhar pt-BR sem decimal: "10.000" é dez mil, nunca dez
    // (auditoria 17/12, 2.2). Decimal com ponto ("2.74") segue decimal.
    normalizado = limpo.replace(/\./g, "");
  } else {
    normalizado = limpo;
  }
  const valor = Number(normalizado);
  return Number.isFinite(valor) ? valor : null;
}

function apelidoSeguro(texto) {
  // Apelido é só exibição via textContent; ainda assim removemos
  // caracteres de controle e limitamos o tamanho.
  const limpo = String(texto).replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "").trim();
  return limpo.slice(0, MAX_APELIDO);
}

export function parseCsvContratos(conteudo) {
  if (typeof conteudo !== "string") return { contratos: [], rejeitadas: [], erro: "conteúdo inválido" };
  if (new TextEncoder().encode(conteudo).length > MAX_BYTES_CSV) {
    return { contratos: [], rejeitadas: [], erro: "arquivo acima do teto de 1 MB" };
  }
  const linhas = conteudo.split(/\r?\n/).filter((l) => l.trim() !== "");
  if (linhas.length > MAX_LINHAS_CSV) {
    return { contratos: [], rejeitadas: [], erro: `acima do teto de ${MAX_LINHAS_CSV} linhas` };
  }
  const contratos = [];
  const rejeitadas = [];
  linhas.forEach((linha, indice) => {
    const numero = indice + 1;
    const partes = linha.split(";").map((p) => p.trim());
    if (indice === 0 && /^apelido$/i.test(partes[0])) return; // cabeçalho
    if (partes.length !== 4) {
      rejeitadas.push({ numero, motivo: "esperado apelido;saldo;meses;taxa_atual" });
      return;
    }
    const [apelidoBruto, saldoTxt, mesesTxt, taxaTxt] = partes;
    const saldo = parseNumeroBR(saldoTxt);
    const meses = parseNumeroBR(mesesTxt);
    const taxaAtual = parseNumeroBR(taxaTxt);
    if (saldo === null || saldo < LIMITES.saldoMin || saldo > LIMITES.saldoMax) {
      rejeitadas.push({ numero, motivo: "saldo fora da faixa aceita" });
      return;
    }
    if (meses === null || !Number.isInteger(meses) || meses < LIMITES.mesesMin || meses > LIMITES.mesesMax) {
      rejeitadas.push({ numero, motivo: "meses fora da faixa aceita" });
      return;
    }
    if (taxaAtual === null || taxaAtual < LIMITES.taxaMin || taxaAtual > LIMITES.taxaMax) {
      rejeitadas.push({ numero, motivo: "taxa_atual fora da faixa aceita" });
      return;
    }
    contratos.push({
      apelido: apelidoSeguro(apelidoBruto) || `Contrato ${contratos.length + 1}`,
      saldo,
      meses,
      taxaAtual,
    });
  });
  return { contratos, rejeitadas, erro: null };
}

// Análise completa do CSV na taxa nova escolhida: taxa inválida vira
// erro tratado (nunca exceção quebrando a importação — auditoria
// 17/12, 2.1); linha inválida já vira rejeitada com motivo no parse.
export function analisarContratosCsv(texto, taxaNova) {
  const { contratos, rejeitadas, erro } = parseCsvContratos(texto);
  if (erro) return { linhas: [], rejeitadas, erro, economiaTotal: 0 };
  if (!Number.isFinite(taxaNova) || taxaNova < LIMITES.taxaMin || taxaNova > LIMITES.taxaMax) {
    return {
      linhas: [],
      rejeitadas,
      erro: `taxa nova inválida: informe entre ${LIMITES.taxaMin}% e ${LIMITES.taxaMax}% ao mês no simulador antes de importar`,
      economiaTotal: 0,
    };
  }
  const linhas = contratos.map((contrato) => ({
    contrato,
    sim: simularPortabilidade({ ...contrato, taxaNova }),
  }));
  const economiaTotal = linhas.reduce((soma, linha) => soma + linha.sim.economiaTotal, 0);
  return { linhas, rejeitadas, erro: null, economiaTotal };
}
