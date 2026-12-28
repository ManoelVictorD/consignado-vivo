# Especialistas por disciplina — consignado-vivo (A110/F93)

Camada adicional aos 9 auditores AUD-01–09 e à auditoria mecânica/quíntupla:
nenhum substitui o outro, ambos crescem, nada diminui (Manoel, 17/12/2026 09:22).
Achado de especialista que vira critério geral entra também no auditor/detector
correspondente na mesma passada.

**Amarração:** vereditos conferidos sobre o HEAD base `4898bc14e9d7b4d4a0a6f0d5bb178ad4295e23af` mais as correções
do commit de fechamento da quíntupla de 17/12/2026 que introduz este arquivo.
**Evidência local desta passada:** 59 testes verdes com cobertura 100% linhas (estados incluido), lint e typecheck checkJs, perf-budget dentro do teto
Referência (arsenal/skill da disciplina + baseline A1–A110) → decisão → evidência
em cada linha; departamento sem superfície é N/A justificado, nunca pulado.

| ID | Departamento | Veredito | Referência → decisão → evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | baseline/arsenal da disciplina → portabilidade do consignado com taxas médias MTE e fonte primária gov.br |
| ESP-02 | Arquitetura de software | PASSA | baseline/arsenal da disciplina → site estático zero-dep runtime: data/analytics/pipeline/estados/app em módulos puros |
| ESP-03 | UX/UI/design system | PASSA | baseline/arsenal da disciplina → identidade própria, estados carregando/vazio/erro, checklist derivado da fonte única |
| ESP-04 | Front-end | PASSA | baseline/arsenal da disciplina → JS com typecheck checkJs, textContent-only, CSP connect-src none, console zero |
| ESP-05 | Back-end/API | N/A | sem servidor/API/banco: superfície inexistente; o aplicável (validação local, contratos internos) está em ESP-02/11/14 |
| ESP-06 | Dados/BI | PASSA | baseline/arsenal da disciplina → validade de 45 dias, rótulo com data do fato, sem número duplicado à mão |
| ESP-07 | Mobile | PASSA | baseline/arsenal da disciplina → responsivo 390px conferido; sem loja por desenho web |
| ESP-08 | Desktop | N/A | sem app desktop empacotado: superfície inexistente |
| ESP-09 | IoT/embarcado | N/A | sem firmware/hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | baseline/arsenal da disciplina → Pages + CI completo; custo zero |
| ESP-11 | Segurança ofensiva | PASSA | baseline/arsenal da disciplina → taxa CSV inválida vira erro tratado, milhar pt-BR exato, apelido sem bidi — regressões nomeadas |
| ESP-12 | Segurança defensiva/AppSec | PASSA | baseline/arsenal da disciplina → serve local com realpath+denylist de dotfiles e anti-rebinding, canário A49 |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | baseline/arsenal da disciplina → CSV só no aparelho; sem conta nem envio |
| ESP-14 | QA/testes todas camadas | PASSA | baseline/arsenal da disciplina → cobertura incluindo UI/estados, mutação, regressões da quíntupla |
| ESP-15 | Performance | PASSA | baseline/arsenal da disciplina → budget e gate visual 3 viewports |
| ESP-16 | Acessibilidade | PASSA | baseline/arsenal da disciplina → axe, aria-busy sempre liberado, foco conferido |
| ESP-17 | Código limpo/higiene | PASSA | baseline/arsenal da disciplina → lint + typecheck checkJs reais; TODO português não é pendência |
| ESP-18 | Documentação/DX | PASSA | baseline/arsenal da disciplina → arquitetura, pipeline, design, matriz, adversarial, auditoria especializada |
| ESP-19 | Release/supply chain | PASSA | baseline/arsenal da disciplina → lock com integrity, SBOM, actions pinadas |
| ESP-20 | Observabilidade/incidente | PASSA | baseline/arsenal da disciplina → status de importação visível com motivo; sem telemetria externa |
| ESP-21 | Dados/ML/IA | N/A | sem modelo/ML/IA própria: superfície inexistente; governança de IA não se aplica a este produto |

Canário A49: presente em README.md e THREAT-MODEL.md, conferido por leitura
de arquivo; URL nunca acessada.

## 2026-12-22 frente G (ESP-19 release/supply chain + ESP-17 higiene)

- SECURITY.md: tabela de versões suportadas coerente com a versão real
  (1.0.0, tag v1.0.0), canal de reporte e prazo de resposta conferidos, política
  de release imutável registrada (tag nunca reescrita, correção em
  versão nova, SBOM + SHA256SUMS + atestação de proveniência).
- release.yml: removido o fallback com sobrescrita de artefato
  publicado; release existente faz o workflow falhar.
- ESP-17: gate Knip 6.57.0 no CI (npm run knip apos npm ci), knip.json com entry de scripts, testes e service worker; baseline 2026-12-22 sem arquivo, export ou dependencia morta; excecoes nomeadas: axe-core carregado de forma dinamica por scripts/axe-check.mjs, @stryker-mutator/core e ferramenta de CLI da mutacao, tests/carga.k6.js fora do Knip porque importa modulo do runtime k6, nao do npm.

## Passada ESP-08 a ESP-14 de 2026-12-26 (baseline A179)

Revisão por tipo de mudança (ESP-12, SSDF PW.7): fórmula da parcela,
ingestão de taxa ou CSV de contratos pede leitura humana com conta
conferida à mão e teste em node:test; interface pede design-lint e
conferência visual; dependência pede auditoria. Automatizado no CI:
lint próprio, knip, typecheck, cobertura com piso de linhas e
funções, Semgrep, CodeQL, gitleaks, Trivy, scorecard, ZAP e frescor
dos dados. Triagem desta passada: orçamento sem consequência,
corrigido; registro do art. 37 genérico demais para simulação e CSV
locais, complementado; faltava teste de transição da decisão de
portabilidade, criado e rodado com node --test.

Vereditos: ESP-08 N/A, painel web estático, sem desktop Electron.
ESP-09 N/A, sem firmware nem dispositivo. ESP-10 PASSA, consequência
em docs/SLO.md. ESP-11 PASSA, scripts/serve.mjs sobe o painel em 127.0.0.1 e
tests/cors-esp11.test.js prova que origem estranha, nula e parecida
recebem 403 sem Access-Control-Allow-Origin e sem
Access-Control-Allow-Credentials, inclusive no preflight. ESP-12 PASSA, decisão acima. ESP-13
PASSA, registro complementado no PRIVACY.md. ESP-14 PASSA, teste de
transição vale, empate e não vale.

## Correção semanal de 28/12/2026: skip-link único

A varredura profunda semanal dos especialistas de 28/12/2026 achou dois links de pular sobrepostos no mesmo ponto nas dez larguras capturadas. Ficou um só, para o conteúdo principal, com foco visível ao tabular e altura mínima de 44 px. O destino secundário segue alcançável pela navegação e pela rolagem da página, sem segundo link escondido competindo pelo mesmo ponto. Identidade, layout e o restante da página foram preservados.
