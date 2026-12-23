# Runbook de operação: Consignado Vivo

Procedimento de operação derivado do README, dos workflows em
`.github/workflows/` e de `docs/ROLLBACK.md` e `docs/SLO.md` deste
repositório. Sem endpoint, contato ou etapa inventados: o que não
existe aqui não está neste roteiro.

## Escopo

Painel do Crédito do Trabalhador (consignado CLT) com KPIs oficiais e simulador de portabilidade pela tabela Price, mais análise de contratos via CSV local no navegador. Simulação educativa: não é proposta de crédito, conforme o aviso do README.

## Subida local

- `npm ci` e `npm run serve` servem o site estático em
  `http://127.0.0.1:4173/` (equivalente a `node scripts/serve.mjs 4173`).
- Verificação: `npm test` e, com o site servido,
  `node scripts/console-check.mjs --url http://127.0.0.1:4173/`,
  `node scripts/axe-check.mjs --url http://127.0.0.1:4173/` e
  `node scripts/visual-check.mjs --url http://127.0.0.1:4173/`.
- `node scripts/export-data.mjs` regenera `data/` a partir de `src/`.

## Publicação

- Push na `main` dispara `.github/workflows/pages.yml` (Deploy GitHub
  Pages), publicando https://manoelvictord.github.io/consignado-vivo/ .
- Release sai por tag no padrão `v*.*.*`, pelo workflow `release.yml`.

## Saúde e verificação

- `uptime.yml` roda de hora em hora contra o site publicado e abre
  uma única issue de alerta em falha; `docs/SLO.md` fixa orçamento de
  erro mensal de 1% das verificações de uptime.
- Frescor é critério de saúde: os dados têm validade de 45 dias, com
  revisão até 31/01/2027, e cada número oficial exibe fonte e data
  (balanço do MTE de 01/12/2026, citado no README).

## Incidente

- Número divergente da fonte oficial ou taxa apresentada como proposta de crédito é o incidente grave: corrija o dado em `src/` com fonte e data novas, regenere `data/` com `export-data` e republique pelo fluxo normal, nunca ajustando só o HTML publicado.
- Registre o que foi observado, o commit em produção e o horário
  antes de corrigir; correção entra pelo fluxo normal, com CI verde,
  nunca por edição direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md` e o roteiro de
  `INCIDENT-RESPONSE.md` quando ele existir na raiz.

## Rollback

- Identifique a última release ou tag boa em GitHub Releases.
- Restaure o artefato dela (no Pages, redeploy do commit da tag; em
  serviço ou binário, a imagem ou o instalador da release), sem tocar
  dado do usuário, conforme `docs/ROLLBACK.md`.
- Verifique depois da restauração: página ou serviço abrindo, console
  limpo e suíte verde no commit restaurado.
- Registre causa e correção no `CHANGELOG.md` antes de nova release.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona deste repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não há plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo de resposta que não esteja em
  `SUPPORT.md` ou `docs/SLO.md`.
