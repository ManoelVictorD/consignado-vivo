# Teste adversarial — Consignado Vivo

Superfície de entrada: campos do simulador e CSV de contratos importado. Sem servidor, o adversário realista é o arquivo/valores hostis tentando quebrar a conta, injetar script ou fazer simulação parecer proposta de crédito.

Casos cobertos (testes + fuzz determinístico):
- CSV com HTML/script no apelido, colunas erradas, saldo/prazo/taxa absurdos, arquivo gigante, linhas demais — rejeitado/contado com motivo, nunca executado (`tests/pipeline.test.js`, `tests/fuzz.test.js`).
- Valores extremos/NaN/infinito no simulador — validação por campo com erro em texto; resultado válido sempre finito e coerente (economia = diferença de juros).
- XSS por apelido de contrato — impossível por construção: DOM só com `textContent`; teste proíbe `innerHTML`/`eval`/`document.write`.
- Confusão oficial × simulação — testes travam 3,48%/2,74%/1,93%, a exigência de fonte+data e o aviso "não é proposta de crédito" na interface e nas exportações.
- Conta Price errada — valores de referência calculados à mão e amortização mês a mês zerando o saldo (`tests/analytics.test.js`).
- Placeholder/segredo no histórico — URI de teste só em pedaços; Gitleaks+TruffleHog no CI.
- Serve local — trava Host/Origin anti-rebinding e confinamento de caminho com separador (`tests/serve.test.js`).

Nenhum achado confirmado em aberto nesta versão; a canary A49 segue como ressalva explícita (ver README/SECURITY/THREAT-MODEL), não como achado de código.
