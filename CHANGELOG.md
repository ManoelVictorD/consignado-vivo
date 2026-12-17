# Changelog — Consignado Vivo

## Fechamento da quíntupla — 2026-12-17

- Serve local com confinamento por realpath e dotfiles bloqueados; cobertura inclui `estados.mjs`; lint e typecheck (tsc checkJs) reais no CI.
- `docs/ESPECIALISTAS.md` ESP-01–21 (A110/F93).

## 1.0.2 — 2026-12-17

- Correção da auditoria quíntupla (passadas 3/4): taxa nova inválida no fluxo CSV vira erro tratado por linha/importação (nunca exceção); parse pt-BR "10.000" = dez mil; validade dos dados mensais encurtada para 45 dias (revisar até 31/01/2027) e rótulo "Carteira ativa em 01/12/2026" (não "hoje"); fonte primária oficial do MTE (gov.br) registrada com URL, inadimplência rebaixada a registro secundário declarado; checklist derivado da fonte única, sem regra de margem sem citação.

## 1.0.1 — 2026-12-17

- Canário A49 plantado (README + THREAT-MODEL, URL nunca acessada); regressão visual pixelmatch com baselines versionadas; estados carregando/vazio com próxima ação; auditoria especializada AUD-01–09 em `docs/AUDITORIA-ESPECIALIZADA.md`.

## 1.0.0 — 2026-12-17

- Nascimento do projeto (lote GitHub 17/12, BI & Dashboards, aprovado em 15/12/2026): painel imersivo do Crédito do Trabalhador com dados do MTE de 01/12/2026 — mais de R$ 200 bilhões desde março/2025, 16,2 milhões de trabalhadores, 62,1 milhões de contratos, carteira ativa de R$ 135,1 bilhões, taxa média 3,48% a.m., portabilidade 2,74% a.m., com garantia 1,93% a.m., inadimplência de 10,80% em outubro/2026 — cada número com fonte e data; recorte regional omitido honestamente por não constar no balanço citado.
- Termômetro de taxa (rótulo e valor fora da barra), simulador de portabilidade pela tabela Price com economia mensal/total e presets oficiais, cenários nas três taxas médias, contratos via CSV local defensivo, exportação CSV/resumo e checklist antigolpe. Aviso educativo fixo: não é proposta de crédito.
- Identidade própria: azul-petróleo profundo + coral vivo sobre areia, KPI grandes e simulador em destaque (tokens em `docs/DESIGN.md`).
- Nascimento completo do piso: coverage com threshold, mutação Stryker agendada com `break`, axe real no navegador, regressão visual em 3 viewports com screenshots olhados e gate de sobreposição/corte, orçamento de performance, frescor com validade declarada, zero `innerHTML`, UI abaixo de 500 linhas por arquivo.
- Segurança de nascimento: CI bloqueante completo (Gitleaks+trava A51, TruffleHog validade, Semgrep+CodeQL SARIF, Trivy, zizmor, SBOM, actions.lock workflows+dependencies, console A39, canary-trava), ZAP DAST, Socket, pre-commit, Dependabot com cooldown, CODEOWNERS A70, INCIDENT-RESPONSE, THREAT-MODEL A57–A64, matriz de testes A65, security.txt, placeholder em pedaços desde o primeiro commit.
- Ressalva A49: canary não plantada (rota válida sem cartão parado não completou neste ambiente em 17/12/2026) — exceção declarada no README/SECURITY/THREAT-MODEL, trava vermelha honesta, plantio pendente em commit próprio.
