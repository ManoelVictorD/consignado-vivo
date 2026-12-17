# Threat Model — Consignado Vivo

Painel estático de BI (Crédito do Trabalhador × simulador de portabilidade) no GitHub Pages. Sem back-end, sem login, sem coleta: os ativos são a **integridade do número exibido** (dado oficial do MTE com fonte/data, simulação educativa nunca confundida com proposta de crédito) e a **confiança do visitante** (nenhum script de terceiro, nenhum dado saindo do navegador — saldo e contratos do usuário ficam na máquina dele).

## Superfícies

| Superfície | Existe? | Observação |
|---|---|---|
| Página estática (Pages) | sim | HTML/CSS/JS próprios, CSP `connect-src 'none'` |
| Entrada do usuário | sim, local | saldo/prazo/taxas e CSV de contratos — tudo no navegador |
| API/back-end/banco | não | N/A por superfície inexistente |
| Autenticação/sessão | não | N/A |
| IA/LLM/agente/MCP | não | N/A (A59) |
| IoT/mobile/desktop nativo | não | N/A (A62) |
| CI/CD (GitHub Actions) | sim | superfície real de supply chain |
| Dependências | mínima | só dev (`playwright-core`, `axe-core`, Stryker); runtime zero |

## Ameaças e controles

- **XSS via CSV/apelido importado** → DOM só com `createElement`/`textContent`; teste proíbe `innerHTML`/`eval`/`document.write`; CSP `script-src 'self'`; apelido limpo e limitado a 60 caracteres.
- **Número falso apresentado como oficial** (integridade) → todo KPI/taxa carrega fonte + data, validação estrutural reprova item sem fonte, testes travam 3,48%/2,74%/1,93% e o exemplo Price conferido à mão; recorte regional omitido por não constar no balanço citado.
- **Simulação lida como proposta de crédito** → aviso educativo fixo na interface, no resumo copiado e no rodapé; economia negativa é reportada como está, nunca escondida.
- **CSV hostil (tamanho, linhas, valores absurdos)** → tetos de 1 MB/500 linhas, faixas numéricas por campo, linha inválida rejeitada com motivo; fuzz determinístico no parser e no simulador.
- **Dado velho exibido como atual** → validade declarada (coletado em 17/12/2026, revisar até 16/04/2027) e teste de frescor que reprova após o teto.
- **Supply chain (action/pacote malicioso)** → SHA pin + `actions.lock` verificado, zizmor, Socket Firewall, Dependabot com cooldown, SBOM, Trivy/Semgrep/CodeQL, `persist-credentials: false`, permissões mínimas, timeout em todo job.
- **Segredo commitado** → Gitleaks histórico completo + trava A51, TruffleHog validade, pre-commit, secret scanning + push protection; placeholder de teste só em pedaços (regra 40).
- **Clickjacking / framing** → frame-buster JS (Pages sem header; `frame-ancestors` fora da meta por A39).
- **Defacement via conta do mantenedor** → CODEOWNERS (workflows + pastas de agente A70), branch protection, PVR, `security.txt`, uptime horário com alerta.
- **Console poluído mascarando erro** → A39: zero mensagens, verificado headless com interação real em CI e local; axe e regressão visual em 3 viewports no mesmo gate.

## A57–A64 (catálogo, baseline v2.17+)

- **A57 Cobertura por catálogo:** ameaças acima mapeadas às classes do catálogo do portfólio; cobertura absoluta **não** é declarada — gap nomeado: DAST só baseline (ZAP), sem teste autenticado porque não há autenticação.
- **A58 ASVS por risco:** superfície pública sem dado pessoal → nível 1 como referência (validação de entrada, CSP, sem segredo no cliente); itens de sessão/criptografia de servidor são N/A.
- **A59 LLM/agente/MCP:** N/A — nenhum modelo, agente ou MCP neste projeto; nenhuma entrada vira prompt.
- **A60 KEV ∩ inventário:** inventário = `package-lock.json` (devDependencies) + actions pinadas; Dependabot alerts + Trivy + `npm audit` no CI cruzam vulnerabilidade conhecida a cada push/semana.
- **A61 SLSA/proveniência:** sem release binária; proveniência = commit pelo fluxo da API do mantenedor + SBOM CycloneDX como artefato do CI + lock de actions. Attestation formal de build é gap nomeado (site estático servido da branch).
- **A62 Superfícies cloud/K8s/IoT/mobile/desktop:** N/A — só Pages estático; nenhuma credencial cloud no repo ou no CI além do token efêmero do Actions com permissões mínimas.
- **A63 Humano (social/insider/físico):** mantenedor único; risco é a conta GitHub — mitigado por CODEOWNERS, branch protection, push protection e PVR; engenharia social contra o mantenedor fica fora do controle do repo (registrado, não fingido). Risco específico do domínio: golpista usando o painel como isca de "portabilidade" — mitigado pelo aviso educativo e pelo checklist antigolpe.
- **A64 Detecção/resposta exercitada:** uptime horário abre issue, ZAP semanal, secret-scan semanal, canary-trava a cada push; procedimento em [INCIDENT-RESPONSE.md](INCIDENT-RESPONSE.md).

## Canário A49

- **Canary token (A49) NÃO plantada** neste nascimento (17/12/2026): a rota válida de criação sem cartão parado não completou neste ambiente (sem navegador operável pelo construtor). Nenhuma URL foi inventada nem acessada. A trava `canary-trava` é estrita e fica **vermelha de propósito** até o plantio em commit próprio, quando a URL https do canário entrar aqui e no README (leitura apenas, nunca acessada por nós).

## Limites honestos

A simulação usa tabela Price sobre saldo/prazo informados e taxas médias oficiais como referência: não inclui CET completo (seguros, tarifas), não garante aprovação e não substitui a proposta da instituição. ZAP baseline não substitui pentest; Pages não permite headers de segurança (compensado com CSP meta + frame-buster).
