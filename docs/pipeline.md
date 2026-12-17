# Pipeline de dados — Consignado Vivo

1. **Fonte oficial (manual, versionada):** números do balanço do MTE de 01/12/2026 entram em `src/data.mjs` com fonte e data por número. `validarKpis`/`validarTaxas` reprovam item sem fonte/data — em teste e no `export-data`. Recorte regional não entra: não consta no balanço citado.
2. **Frescor:** `FRESCOR` declara coleta (17/12/2026) e validade (120 dias, revisar até 16/04/2027); `tests/frescor.test.js` reprova após o teto, obrigando buscar novo balanço em vez de exibir dado velho como atual.
3. **Exportação:** `npm run export-data` gera `data/contexto-oficial.json`, `data/simulacao-exemplo.csv|.txt` e `data/modelo-contratos.csv` a partir de `src/` — dado derivado nunca é editado à mão.
4. **Ingestão do usuário:** CSV `apelido;saldo;meses;taxa_atual` lido localmente (navegador ou `scripts/ingest.mjs`), com tetos de 1 MB/500 linhas, faixas por campo e rejeição contada com motivo. Linha inválida nunca vira zero silencioso; nada é enviado a servidor.
5. **Atualização:** novo balanço do MTE → atualizar `src/data.mjs` com nova fonte/data e frescor, rodar testes (que travam os valores), regenerar `data/` e registrar no CHANGELOG.
