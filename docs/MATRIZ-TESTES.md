# Matriz de testes — Consignado Vivo (A65)

49 testes reais do runner (`npm test`), incluindo as regressões do serve local.

Regra: camada só é declarada com evidência localizável (arquivo de teste, job de CI ou leitura ao vivo); o resto é **GAP** nomeado ou **N/A** por superfície inexistente — nunca por improbabilidade, custo ou conveniência. Enumeração completa das 40 camadas da matriz vigente.

| Camada | Estado | Evidência / justificativa |
|---|---|---|
| Unidade | ✅ | 49 testes do runner (`npm test`): analytics, pipeline, fuzz, frescor, segurança, serve |
| Componente | GAP nomeado | sem teste de componente isolado da UI — dono: mantenedor |
| Integração | ✅ | pipeline CSV completo (`tests/pipeline.test.js`) + ingest/export |
| Contrato/API | N/A | sem API/back-end; contrato é o CSV de importação, testado no pipeline |
| Sistema | ✅ | fluxo importar→simular→exportar nos testes + console-check |
| E2E/UI | ✅ | Playwright headless com interação real (`scripts/console-check.mjs`) local + CI |
| Acessibilidade | ✅ | axe-core real no navegador (`scripts/axe-check.mjs`), critical/serious reprova; 0 violações no nascimento |
| Visual/regressão | ✅ | `scripts/visual-check.mjs`: 3 viewports (1440/834/390), screenshots como artefato do CI, gate de rolagem horizontal e rótulo sobreposto/cortado; screenshots olhados no nascimento |
| Performance | ✅ | `scripts/perf-budget.mjs`: orçamento de bytes da UI (medido 38.608, budget 44.000) |
| Carga | N/A | estático no Pages; cálculo local limitado por tetos do parser |
| Estresse | GAP nomeado | tetos de parser testados; sem estresse de UI com 500 contratos |
| Soak | N/A | página estática sem processo de longa duração |
| Spike | N/A | sem serviço próprio para pico |
| Segurança SAST | ✅ | Semgrep ERROR + CodeQL security-extended + `tests/security.test.js` |
| Segurança DAST | ✅ | ZAP baseline contra o Pages (falha em HIGH) |
| Segurança IAST | N/A | sem aplicação servida instrumentável |
| SCA | ✅ | npm audit, Trivy fs, Dependabot com cooldown, Socket Firewall, SBOM CycloneDX |
| Secret scan | ✅ | Gitleaks histórico + trava A51, TruffleHog, pre-commit |
| Fuzz | ✅ | `tests/fuzz.test.js` (simulador/Price/validação/CSV/parser, seed fixa, 11.000 casos) |
| Pentest | GAP nomeado | sem pentest dedicado; serve local com trava Host/Origin testada — dono: mantenedor |
| Mutação | ✅ | Stryker `src/analytics.mjs` + `src/pipeline.mjs`, score medido 78,24, break=78; workflow agendado `elevacao.yml` |
| Property-based | ✅ | fuzz com invariantes e seed fixa (`tests/fuzz.test.js`) |
| Snapshot | GAP nomeado | sem snapshot de saída automatizado (screenshots são artefato, não baseline comparada) |
| Compatibilidade | GAP nomeado | Node pinado; sem matriz de navegadores |
| Dispositivo | GAP nomeado | sem teste em dispositivo real |
| Responsivo | ✅ | visual-check em desktop/tablet/celular com gate mecânico |
| Offline/PWA | GAP nomeado | sem PWA/service worker; página estática sem estado de servidor |
| Migração/dados | N/A | sem banco; dados versionados em `data/` |
| Backup/restore | N/A | sem persistência do usuário além do navegador; exportação CSV/resumo testada |
| Caos/resiliência | GAP nomeado | sem injeção de falha; uptime monitorado (A28) |
| Observabilidade | ✅ | uptime do Pages; zero coleta/telemetria |
| Aceitação/UAT | GAP nomeado | sem UAT formal |
| Regressão | ✅ | suíte completa a cada mudança (`npm test` no CI) + `tests/serve.test.js` |
| Smoke/sanidade | ✅ | uptime + console-check no CI |
| Exploratório | GAP nomeado | sem sessão charter registrada |
| i18n | N/A | produto pt-BR por desenho (Crédito do Trabalhador brasileiro) |
| Usabilidade | GAP nomeado | sem teste com usuário |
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
| Regressão visual (A85) | `scripts/visual-check.mjs` 3 viewports + screenshots artefato; gate de sobreposição/corte de rótulo e rolagem horizontal |
| Performance (A86) | `scripts/perf-budget.mjs` + `scripts/perf-budget.json` (38.608 medidos, budget 44.000) no CI |
| Frescor (A87) | `tests/frescor.test.js`: validade declarada 120 dias (revisar até 16/04/2027) + fonte/data em cada número |
| innerHTML (A88) | zero atribuições em src (DOM/textContent), travado em `tests/security.test.js` |
| Monolito UI (A89) | maior arquivo de UI: `src/app.mjs` com 262 linhas (limite 800, ideal 500) |
| Snapshot local (A90) | nascimento publicado via API com parent confirmado; snapshot local sincronizado após o push |

## Auditores especializados AUD-01–AUD-09 (A98–A106, regra 52)

Gate de nascimento conferido em 17/12/2026 sobre o HEAD publicado (SHA no log do lote): AUD-01 segurança ✅ (CI completo + THREAT-MODEL A57–A64) · AUD-02 testes ✅ (49 testes, coverage/mutação/fuzz) · AUD-03 design/personalidade ✅ (identidade própria petróleo+coral, DESIGN.md) · AUD-04 layout visual ✅ (3 viewports olhados, rótulo sem sobreposição) · AUD-05 acessibilidade ✅ (axe 0 violações) · AUD-06 performance ✅ (budget de bytes) · AUD-07 dados/frescor ✅ (fonte+data, validade) · AUD-08 documentação ✅ (README/MATRIZ/THREAT/SECURITY/INCIDENT/CHANGELOG) · AUD-09 supply chain ✅ (SHA+actions.lock, cooldown, SBOM). Ressalva única: canário A49 não plantada, declarada, trava vermelha honesta.
