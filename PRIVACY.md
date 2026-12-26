# Privacidade — Consignado Vivo

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.

## Registro de tratamento (LGPD, ESP-13)
- Finalidade: executar a tarefa pedida pelo usuário neste produto.
- Base legal: execução de contrato/legítimo interesse conforme o uso;
  dado sensível só com base legal específica declarada na interface.
- Retenção: dado local expira/apaga pelo próprio usuário; sem cópia
  em servidor além do que o serviço configurado por ele exigir.
- Direitos: acesso, correção, exportação e eliminação pelo canal do
  SECURITY.md; encarregado/DPO responde por esse canal.
- IA Aplicada: quando houver modelo/IA, a interface declara uso,
  limites e revisão humana para decisão sobre pessoa.

## Registro das operações de tratamento atualizado (art. 37, 2026-12-26)

Complemento ao registro acima, com o fluxo conferido no código. As
taxas e os indicadores do painel são dados públicos agregados
ingeridos na construção da página, sem pessoa identificada. A
simulação de portabilidade (saldo, prazo, taxa atual e taxa nova) e
o CSV de contratos que a pessoa importa são tratados só no
navegador dela, para mostrar parcela, juros e economia; nada é
enviado a servidor, porque a página é estática e não tem conta.
Finalidade: a pessoa comparar o próprio contrato. Base legal:
legítimo interesse dela na própria decisão financeira, com dado que
ela mesma digita ou importa. Compartilhamento: nenhum. Retenção: o
que fica no navegador pode ser apagado limpando os dados do site.
Se um dia houver conta ou envio de contrato, este registro muda
antes da publicação.
