# Consignado Vivo

**Painel imersivo do Crédito do Trabalhador (consignado CLT) + simulador de portabilidade com a conta aberta.**

Ao vivo: https://manoelvictord.github.io/consignado-vivo/

O programa passou de **R$ 200 bilhões** desde março/2025, com **16,2 milhões** de trabalhadores e **62,1 milhões** de contratos; a carteira ativa é de **R$ 135,1 bilhões** (10,1 milhões de trabalhadores, 26,8 milhões de contratos). A taxa média dos contratos ativos é **3,48% ao mês** — mas quem faz portabilidade paga em média **2,74%**, e a operação com garantia, **1,93%**. O trabalhador paga a taxa velha sem ver a economia da troca; este painel mostra os números oficiais e calcula a economia no contrato dele.

Fonte de todos os números do programa: **Ministério do Trabalho e Emprego (MTE), balanço do Crédito do Trabalhador, 01/12/2026**. Inadimplência do consignado privado de **10,80%** em outubro/2026. Recorte por região não é exibido: o balanço citado não traz essa quebra, e estimar seria inventar número.

## Captura de tela

![Captura de tela da interface do projeto](tests/visual-baselines/desktop.png)

## O que tem aqui

- **KPIs oficiais grandes** com fonte e data em cada número.
- **Termômetro de taxa**: barras das três taxas médias (3,48% × 2,74% × 1,93% ao mês), valor fora da barra, sem corte nem sobreposição.
- **Simulador de portabilidade** (saldo, meses restantes, taxa atual → taxa nova) pela **tabela Price**, com economia mensal e total, presets das médias oficiais e aviso educativo. Exemplo: R$ 10.000 em 24 meses, de 3,48% para 2,74% ao mês, economiza **R$ 1.136,67** de juros (parcela de R$ 621,42 → R$ 574,06).
- **Cenários**: o mesmo contrato nas três taxas médias, com taxa efetiva anual.
- **Contratos via CSV local** (`apelido;saldo;meses;taxa_atual`): analisa vários contratos de uma vez, tudo no navegador — nada é enviado.
- **Exportação** do resumo (copiar) e CSV da simulação; checklist antes de portar.

> Simulação educativa: **não é proposta de crédito**, não garante aprovação nem taxa. Confira o Custo Efetivo Total (CET) antes de assinar qualquer portabilidade.

## Rodar localmente

Requer Node.js 24.24.0+ (só para testes e scripts; o site é estático, zero dependência de runtime).

```bash
npm ci
npm test               # suíte completa (node:test)
npm run test:coverage  # coverage com threshold (ratchet)
node scripts/serve.mjs 4173
# gates de UI com o site servido:
node scripts/console-check.mjs --url http://127.0.0.1:4173/
node scripts/axe-check.mjs --url http://127.0.0.1:4173/
node scripts/visual-check.mjs --url http://127.0.0.1:4173/
node scripts/perf-budget.mjs
node scripts/export-data.mjs   # regenera data/ a partir de src/
node scripts/ingest.mjs data/modelo-contratos.csv
```

## Estrutura

- `src/data.mjs` — dados com fonte/data e validade (frescor de 45 dias, revisar até 31/01/2027): balanço do MTE de 01/12/2026 com URL primária oficial (gov.br); inadimplência de outubro/2026 declarada como registro secundário, sem divulgação primária localizada nesta curadoria.
- `src/analytics.mjs` — matemática Price, cenários, validações, exportações.
- `src/pipeline.mjs` — ingestão defensiva de CSV de contratos.
- `src/app.mjs` — interface (DOM via `textContent`, zero `innerHTML`).
- `data/` — contexto oficial e exemplos gerados de `src/` (fonte única).
- `docs/MATRIZ-TESTES.md` — matriz de testes (A65) com evidência por camada.
- `docs/DESIGN.md` — tokens e identidade (azul-petróleo + coral).
- `THREAT-MODEL.md`, `SECURITY.md`, `INCIDENT-RESPONSE.md` — segurança e resposta.

## Segurança e qualidade

CI bloqueante com testes + coverage threshold, Gitleaks (histórico completo, trava A51), TruffleHog, Trivy, Semgrep, CodeQL, zizmor, SBOM, `actions.lock` verificado, console silencioso (A39), axe, regressão visual em 3 viewports e orçamento de performance. Mutação (Stryker) agendada semanalmente com `break`. Actions fixadas por SHA, permissões mínimas, timeout em todo job, Dependabot com cooldown.

- **Canary token (A49) plantado em 17/12/2026:** https://pi8bc78ii53oqc4y3hlxr3zo4.canarytokens.com/ —
  tripwire de detecção (web bug, memo conforme o repositório); se
  alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca
  acessada por nós; a trava `canary-trava` confere a presença aqui e
  no THREAT-MODEL sem acessar a URL.

## Licença

MIT — ver [LICENSE](LICENSE).

## Como usar

```bash
npm ci --ignore-scripts
npm run serve
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
