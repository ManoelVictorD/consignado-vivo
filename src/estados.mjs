// estados.mjs — estados de interface (A95): carregando com skeleton
// (aria-busy, altura reservada, sem salto de layout), vazio com
// próxima ação e erro com recuperação. Só createElement/textContent.

export function montarCarregando(doc, mensagem = "Carregando…") {
  const caixa = doc.createElement("div");
  caixa.className = "estado-carregando";
  caixa.dataset.estado = "carregando";
  caixa.setAttribute("aria-busy", "true");
  caixa.setAttribute("role", "status");
  const barra = doc.createElement("div");
  barra.className = "skeleton skeleton-linha";
  barra.setAttribute("aria-hidden", "true");
  const texto = doc.createElement("p");
  texto.textContent = mensagem;
  caixa.append(barra, texto);
  return caixa;
}

export function montarVazio(doc, mensagem, proximaAcao) {
  const caixa = doc.createElement("div");
  caixa.className = "estado-vazio";
  caixa.dataset.estado = "vazio";
  const texto = doc.createElement("p");
  texto.textContent = proximaAcao ? `${mensagem} ${proximaAcao}` : mensagem;
  caixa.append(texto);
  return caixa;
}

export function linhaVazia(doc, colunas, mensagem, proximaAcao) {
  const tr = doc.createElement("tr");
  const td = doc.createElement("td");
  td.className = "vazio";
  td.colSpan = colunas;
  td.dataset.estado = "vazio";
  td.textContent = proximaAcao ? `${mensagem} ${proximaAcao}` : mensagem;
  tr.append(td);
  return tr;
}
