# ADR 0001 — Registro de decisões de arquitetura

Status: aceito (2026-12-18, elevação ESP-02).

## Contexto
Painel imersivo do Crédito do Trabalhador (consignado CLT) com dados do MTE de 01/12/2026: mais de R$ 200 bilhões desde março/2025, 16,2 milhões de trabalhadores, taxa média de 3,48% ao mês, portabilidade a 2,74% e operação com garantia a 1,93%. Termômetro de taxa e simulador de portabilidade pela tabela Price, com fonte e data em cada número. Site estático, zero dependência de runtime. evolui com auditorias recorrentes de especialistas
(ESP-01–21). Decisão relevante sem registro vira retrabalho e regressão.

## Decisão
Toda decisão estrutural (fronteira de módulo, dependência, formato de
dado, controle de segurança, superfície pública) ganha um ADR numerado
nesta pasta, com contexto, decisão, alternativas e consequência.
Núcleo de regra de negócio fica puro e testável; borda (UI, rede, disco)
depende do núcleo, nunca o contrário (fitness conferida nos testes).

## Consequência
Histórico auditável; revisão de arquitetura compara código × ADR.
