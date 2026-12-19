# Auditoria especializada — AUD-01 a AUD-09 (baseline A98–A106)

Re-verificação na auditoria recorrente mecânica de 17/12/2026 sobre o
HEAD base `c79de9c` e o commit desta correção (canário A49 plantado,
regressão visual com baseline pixelmatch, estados carregando/vazio).
Auditor que reprova corrige e re-verifica na mesma passada: a
regressão visual era só captura+bounding boxes, sem baseline — agora
compara pixel a pixel com `tests/visual-baselines/`.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Folha de contato textual do lote: cnh-no-prazo = placa verde sobre asfalto; frio-que-prova = gelo com gráfico contínuo; pix-automatico-pronto = menta+uva com cartões de calendário; matricula-prazo-api = caderno pautado; mcp-versao-segura = café com ficha. Aqui é azul-petróleo profundo + coral vivo sobre areia, KPI assimétricos e termômetro de taxa com valor fora da barra — diferenciação estrutural, não só paleta; sem grade genérica nem Power BI tradicional |
| AUD-02 Layout visual | PASSA | Screenshots desktop 1440×1000, tablet 834×1112 e celular 390×844 olhados (baselines versionadas); rubrica: zero sobreposição de rótulo/valor do termômetro, zero corte, zero overflow horizontal, diff visual 0,000% local contra a baseline |
| AUD-03 UX/navegação | PASSA | Percurso KPI → termômetro → simulador (presets oficiais) → cenários → CSV local → checklist exercitado no console-check; estados carregando (skeleton aria-busy na importação), vazio com próxima ação e erro role=alert testados |
| AUD-04 Acessibilidade/performance | PASSA | Axe-core real no Chromium 0 violações critical/serious; performance budget medido 41.350 bytes (teto 44.000, ratchet), foco visível e prefers-reduced-motion |
| AUD-05 Front-end | PASSA | Console zero no carregamento+interação, zero innerHTML (teste trava), suíte 52 testes verdes com coverage threshold, UI maior arquivo 262 linhas, dados extremos no CSV defensivo |
| AUD-06 Back-end | PASSA | Superfície de dados auditada: números oficiais MTE com fonte+data e validade declarada, pipeline CSV com rejeição nomeada e teto de 1 MB, nenhum dado sai do navegador (CSP connect-src 'none'), testes adversariais e fuzz de 11.000 casos verdes |
| AUD-07 Full-stack | N/A | Superfície inexistente: sem servidor nem integração cliente-servidor (painel estático); contrato interno CSV/JSON validado na importação/exportação com testes |
| AUD-08 Arsenal/referências | PASSA | Referência→decisão→evidência: termômetro de taxa de mercado → barra com valor fora e leitura em linguagem simples (`docs/DESIGN.md`); balanço MTE 01/12/2026 → KPI com fonte/data por número; template de nascimento → piso completo (`docs/MATRIZ-TESTES.md`) |
| AUD-09 Cético independente | PASSA | Refutação tentada: conta Price conferida à mão (R$ 10.000/24m de 3,48% para 2,74% economiza R$ 1.136,67), região omitida sem inventar quebra, CSV hostil rejeitado por linha; canário A49 plantado em 17/12/2026 por leitura de arquivo, URL nunca acessada |

## Correção da auditoria especializada de 2026-12-19 (AUD-04)

Base auditada: HEAD `6fbdeaecf03478766ce6187ee87673789e340932`, relido ao
vivo e igual ao snapshot local antes da correção.

| Erro | Correção na causa | Evidência depois |
|---|---|---|
| axe `scrollable-region-focusable` (2 nós em tablet e celular): regiões roláveis das tabelas sem foco de teclado | `tabindex="0"`, `role="region"` e `aria-label` nomeando cada tabela nas duas regiões | axe zero nos 3 viewports, servindo o snapshot local |
| CLS confirmado sem interceptação: 0,351 no desktop, 0,645 no tablet e 0,508 no celular, causado pelos KPIs e pela fonte do hero preenchidos por JavaScript depois da primeira pintura | cartões de KPI e fonte do hero pré-renderizados no HTML com os mesmos valores dos dados; o JavaScript troca o conteúdo na mesma tarefa, sem pintura intermediária | CLS 0 nos 3 viewports; console zero; overflow horizontal 0 |

O erro de console da captura interceptada era artefato da interceptação:
`sw.js` responde 200 por curl e o console local é zero. Screenshots antes
e depois olhados com rubrica de sobreposição, corte, fora de card e
overflow: nenhum defeito visual. Suíte completa: 62 testes verdes,
incluindo a regressão nomeada `regressao-auditoria-2026-12-19.test.js`,
que confere os KPIs do HTML contra os dados.

O pré-render dos KPIs respeitou o orçamento de performance existente
sem subir o teto (46.696 de 46.700 bytes), com enxugamento de marcação e comentários.
