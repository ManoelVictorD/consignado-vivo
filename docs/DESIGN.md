# Design — Consignado Vivo

Identidade própria (nunca a paleta Armadaine): **azul-petróleo profundo + coral vivo sobre areia**, painel imersivo com KPI grandes e simulador em destaque — não é grade genérica de cards iguais nem Power BI tradicional.

## Tokens (`styles.css` `:root`)

| Token | Valor | Uso |
|---|---|---|
| `--petroleo` | `#04303c` | hero, títulos, faixa de economia, rodapé |
| `--petroleo-2` | `#0a4656` | gradiente do hero, barra de portabilidade |
| `--coral` | `#ff6b4a` | acento vivo: KPI principal, barra da taxa média, borda do simulador |
| `--coral-escuro` | `#b23a1e` | texto de aviso/erro sobre fundo claro (contraste) |
| `--areia` | `#f7f3ec` | fundo da página e texto sobre petróleo |
| `--papel` | `#fffdf8` | superfícies de seção/tabela |
| `--tinta` | `#10222a` | texto principal |
| `--tinta-suave` | `#3d5560` | texto secundário |
| `--verde` | `#0e6b4f` | barra da operação com garantia, status positivo |
| `--raio` | `18px` | raio padrão de superfícies |

Tipografia: pilha do sistema (`Segoe UI`, system-ui, …) — zero fonte externa, zero requisição. KPI principal e economia em escala grande (clamp até 3,6rem/3,4rem).

## Regras de layout

- **Termômetro de taxa:** cada linha é grade de três colunas (rótulo | trilho | valor). O valor fica **fora** da barra, em coluna própria com `white-space: nowrap`; no celular o trilho desce para a linha de baixo. Rótulo nunca sobrepõe nem é cortado — provado pelo gate `scripts/visual-check.mjs` (bounding boxes) e pelos screenshots dos 3 viewports.
- **Hierarquia:** hero petróleo em tela cheia com KPI assimétricos (o primeiro ocupa duas colunas), simulador com borda coral e sombra como peça central, tabelas com rolagem horizontal contida.
- **Estados:** carregando com skeleton aria-busy (boot do resultado e importação de CSV, sem salto de layout), vazio com próxima ação (contratos/cenários), erro de validação em texto com `role="alert"`, economia negativa reportada com alerta, foco visível coral-escuro, `prefers-reduced-motion` respeitado, skip-link para o simulador.
- **Acessibilidade:** axe-core real no navegador reprova violação critical/serious; contraste conferido pelo próprio axe (0 violações no nascimento).
