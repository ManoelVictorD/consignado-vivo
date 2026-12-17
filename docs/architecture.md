# Arquitetura — Consignado Vivo

Site estático sem build e sem dependência de runtime. Três camadas puras + interface:

- `src/data.mjs` — fonte única do dado oficial: KPIs e taxas do MTE (01/12/2026) com fonte+data por número, validade de frescor declarada, padrão e limites do simulador, aviso educativo.
- `src/analytics.mjs` — núcleo puro e testável: tabela Price (`parcelaPrice`, total, juros), taxa anual efetiva, simulação de portabilidade, cenários nas taxas oficiais, escala do termômetro, validações estruturais e exportações (resumo/CSV).
- `src/pipeline.mjs` — ingestão defensiva do CSV de contratos do usuário (tetos de 1 MB/500 linhas, número pt-BR estrito, rejeição contada com motivo).
- `src/app.mjs` — DOM via `createElement`/`textContent` (zero `innerHTML`), estado local, download via Blob, frame-buster, CSP `connect-src 'none'`: nada sai do navegador.

Scripts: `export-data.mjs` regenera `data/` de `src/`; `ingest.mjs` valida CSV fora do navegador; `serve.mjs` (trava Host/Origin anti-rebinding + confinamento de caminho) serve localmente para os gates `console-check.mjs` (A39), `axe-check.mjs` e `visual-check.mjs` (3 viewports), que compartilham `navegador.mjs`; `perf-budget.mjs` cobra o orçamento de bytes. Deploy: GitHub Pages via workflow com actions pinadas por SHA e `actions.lock` verificado.
