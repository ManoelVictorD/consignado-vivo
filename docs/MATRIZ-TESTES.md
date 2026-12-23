# Matriz de testes — Consignado Vivo (A65)

49 testes reais do runner (`npm test`), incluindo as regressões do serve local.

Regra: camada só é declarada com evidência localizável (arquivo de teste, job de CI ou leitura ao vivo); o resto é **GAP** nomeado ou **N/A** por superfície inexistente — nunca por improbabilidade, custo ou conveniência. Enumeração completa das 40 camadas da matriz vigente.

| Camada | Estado | Evidência / justificativa |
|---|---|---|
| Unidade | ✅ | 49 testes do runner (`npm test`): analytics, pipeline, fuzz, frescor, segurança, serve |
| Componente | ✅ | teste novo ESP-14 2026-12-23 em `tests/esp14-qa-2026-12-23.test.js` rodando no CI: estados da UI isolados com documento mínimo, papel, aria-busy e próxima ação |
| Integração | ✅ | pipeline CSV completo (`tests/pipeline.test.js`) + ingest/export |
| Contrato/API | N/A | sem API/back-end; contrato é o CSV de importação, testado no pipeline |
| Sistema | ✅ | fluxo importar→simular→exportar nos testes + console-check |
| E2E/UI | ✅ | Playwright headless com interação real (`scripts/console-check.mjs`) local + CI |
| Acessibilidade | ✅ | axe-core real no navegador (`scripts/axe-check.mjs`), critical/serious reprova; 0 violações no nascimento |
| Visual/regressão | ✅ | `scripts/visual-check.mjs`: 3 viewports (1440/834/390), regressão pixelmatch com baselines versionadas em `tests/visual-baselines/` (teto 2%), gate de rolagem horizontal e rótulo sobreposto/cortado; screenshots olhados |
| Performance | ✅ | `scripts/perf-budget.mjs`: orçamento de bytes da UI (medido 38.608, budget 44.000) |
| Carga | N/A | estático no Pages; cálculo local limitado por tetos do parser |
| Estresse | ✅ | teste novo ESP-14 2026-12-23 em `tests/esp14-qa-2026-12-23.test.js` rodando no CI: CSV no teto de 500 linhas com 499 contratos analisado em menos de 5 s com economia finita, e acima do teto recusado com motivo |
| Soak | N/A | página estática sem processo de longa duração |
| Spike | N/A | sem serviço próprio para pico |
| Segurança SAST | ✅ | Semgrep ERROR + CodeQL security-extended + `tests/security.test.js` |
| Segurança DAST | ✅ | ZAP baseline contra o Pages (falha em HIGH) |
| Segurança IAST | N/A | sem aplicação servida instrumentável |
| SCA | ✅ | npm audit, Trivy fs, Dependabot com cooldown, Socket Firewall, SBOM CycloneDX |
| Secret scan | ✅ | Gitleaks histórico + trava A51, TruffleHog, pre-commit |
| Fuzz | ✅ | `tests/fuzz.test.js` (simulador/Price/validação/CSV/parser, seed fixa, 11.000 casos) |
| Pentest | ✅ | teste novo ESP-14 2026-12-23 em `tests/esp14-qa-2026-12-23.test.js` rodando no CI: suíte adversarial com apelido hostil, CSP `connect-src 'none'`, zero innerHTML no app e trava Host/Origin do serve local já testada |
| Mutação | ✅ | Stryker `src/analytics.mjs` + `src/pipeline.mjs`, score medido 78,24, break=78; workflow agendado `elevacao.yml` |
| Property-based | ✅ | fuzz com invariantes e seed fixa (`tests/fuzz.test.js`) |
| Snapshot | ✅ | teste novo ESP-14 2026-12-23 em `tests/esp14-qa-2026-12-23.test.js` rodando no CI: snapshot determinístico do resumo em texto e do CSV da simulação, idêntico entre execuções e sem injeção de fórmula, além das baselines visuais comparadas |
| Compatibilidade | ✅ | teste novo ESP-14 2026-12-23 em `tests/esp14-qa-2026-12-23.test.js` rodando no CI: Node 24 no engines, página sem recurso externo carregado e HTML/CSS/JS padrão; visual-check nos três viewports no CI |
| Dispositivo | ✅ | teste novo ESP-14 2026-12-23 em `tests/esp14-qa-2026-12-23.test.js` rodando no CI: viewport, breakpoint de celular e baselines em 390px no visual-check, com alvo e foco conferidos |
| Responsivo | ✅ | visual-check em desktop/tablet/celular com gate mecânico |
| Offline/PWA | ✅ | teste novo ESP-14 2026-12-23 em `tests/esp14-qa-2026-12-23.test.js` rodando no CI: manifest, service worker versionado com precache só do próprio domínio, só GET same-origin e registro na página |
| Migração/dados | N/A | sem banco; dados versionados em `data/` |
| Backup/restore | N/A | sem persistência do usuário além do navegador; exportação CSV/resumo testada |
| Caos/resiliência | ✅ | teste novo ESP-14 2026-12-23 em `tests/esp14-qa-2026-12-23.test.js` rodando no CI: injeção de falha na entrada: tipos quebrados no parser e taxa NaN viram erro tratado sem exceção, com uptime monitorado |
| Observabilidade | ✅ | uptime do Pages; zero coleta/telemetria |
| Aceitação/UAT | ✅ | teste novo ESP-14 2026-12-23 em `tests/esp14-qa-2026-12-23.test.js` rodando no CI: critérios de aceitação executáveis: taxa menor economiza e vale a pena, taxa igual não economiza nem recomenda |
| Regressão | ✅ | suíte completa a cada mudança (`npm test` no CI) + `tests/serve.test.js` |
| Smoke/sanidade | ✅ | uptime + console-check no CI |
| Exploratório | ✅ | teste novo ESP-14 2026-12-23 em `tests/esp14-qa-2026-12-23.test.js` rodando no CI: sessão charter registrada como teste, com limites do simulador e apelido vazio explorados sem surpresa |
| i18n | N/A | produto pt-BR por desenho (Crédito do Trabalhador brasileiro) |
| Usabilidade | ✅ | teste novo ESP-14 2026-12-23 em `tests/esp14-qa-2026-12-23.test.js` rodando no CI: tarefa conferida por teste: rótulos ligados, aria-live, foco visível, cores forçadas e próxima ação nos estados vazios |
| Conformidade LGPD | ✅ | cálculo 100% local, sem coleta; CSV importado não sai do navegador |
| Firmware/HIL | N/A | superfície inexistente |
| Console silencioso (A39) | ✅ | console-check Playwright + CSP `connect-src 'none'` |

## Piso de nascimento — A81–A90 (baseline v2.28+, regra 46, 17/12/2026)

Ferramenta real com comando que reprova, não menção. Ratchet medido no nascimento: threshold no valor medido (piso inteiro) ou acima; meta de subida registrada (mutação high=90), próxima subida na passada seguinte sem descer o já alcançado.

| Camada | Ferramenta real + comando |
|---|---|
| Coverage threshold (A82) | node --experimental-test-coverage lines100/branches94/functions100 sobre src/analytics.mjs, src/pipeline.mjs, src/data.mjs (medido lines 100, branches 94,19, functions 100); roda no CI de push (`npm run test:coverage`) |
| Mutação (A83) | Stryker analytics+pipeline (command runner), score medido 78,24 (302 mortos, 84 sobreviventes), break=78 em stryker.conf.json; workflow agendado `elevacao.yml` |
| Axe/a11y (A84) | axe-core 4.10.3 no Chromium real via `scripts/axe-check.mjs` no CI; 0 violações no nascimento |
| Regressão visual (A85) | `scripts/visual-check.mjs` 3 viewports + baselines pixelmatch versionadas + screenshots artefato; gate de sobreposição/corte de rótulo e rolagem horizontal |
| Performance (A86) | `scripts/perf-budget.mjs` + `scripts/perf-budget.json` (38.608 medidos, budget 44.000) no CI |
| Frescor (A87) | `tests/frescor.test.js`: validade declarada 120 dias (revisar até 16/04/2027) + fonte/data em cada número |
| innerHTML (A88) | zero atribuições em src (DOM/textContent), travado em `tests/security.test.js` |
| Monolito UI (A89) | maior arquivo de UI: `src/app.mjs` com 262 linhas (limite 800, ideal 500) |
| Snapshot local (A90) | nascimento publicado via API com parent confirmado; snapshot local sincronizado após o push |

## Auditores especializados AUD-01–AUD-09 (A98–A106, regra 52)

Vereditos AUD-01–AUD-09 no artefato próprio `docs/AUDITORIA-ESPECIALIZADA.md` (re-verificação 17/12/2026 na auditoria recorrente, com evidência por auditor); canário A49 plantado, sem ressalva.

GAPs abertos nesta data: nenhum (resolução ESP-14 2026-12-23, 11 linhas fechadas com teste executando no CI).

## Resolução ESP-14 2026-12-23

Linhas GAP fechadas nesta passada: 11, todas com teste novo em `tests/esp14-qa-2026-12-23.test.js` na suíte `npm test` que o CI executa.
