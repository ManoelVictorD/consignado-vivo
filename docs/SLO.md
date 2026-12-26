# SLO e recuperação — Consignado Vivo

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Orçamento de erro e consequência (ESP-10, 2026-12-26)

Duas coisas precisam estar certas para o trabalhador decidir a
portabilidade: a página abrir e a taxa média exibida ser a vigente.
SLO: 99% das verificações horárias de uptime da página em 30 dias e
dado de taxa dentro do prazo de frescor cobrado pelo workflow.
Orçamento: 1% das verificações da janela. Estourado, param gráfico
novo, cenário novo e redesenho do painel: só entra correção urgente
nomeada pelo mantenedor (conta da parcela errada, taxa vencida
exibida como atual) e correção de segurança, até sete dias seguidos
verdes. Quem declara e libera é o mantenedor, com registro aqui.
Economia de portabilidade calculada com sinal trocado não consome
orçamento: é incidente, porque induz a trocar para o contrato pior.
