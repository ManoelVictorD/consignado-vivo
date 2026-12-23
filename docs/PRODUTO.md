# Produto: Consignado Vivo

Painel imersivo do Crédito do Trabalhador (consignado CLT) com dados do MTE de 01/12/2026: mais de R$ 200 bilhões desde março/2025, 16,2 milhões de trabalhadores, taxa média de 3,48% ao mês, portabilidade a 2,74% e operação com garantia a 1,93%. Termômetro de taxa e simulador de portabilidade pela tabela Price, com fonte e data em cada número. Site estático, zero dependência de runtime.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Árvore de oportunidade e solução (OST, A131)

North Star registrada nesta seção: contratos de consignado CLT em que o trabalhador comparou a taxa atual com a de portabilidade e viu a economia em reais antes de decidir. É definição registrada a partir da dor e das funcionalidades reais deste repositório, sem telemetria afirmada e sem número de uso inventado.

Resultado buscado, ligado à North Star: O trabalhador deixa de pagar a taxa antiga por desconhecimento e só porta quando a conta, com CET conferido, mostra ganho real.

Oportunidades, a partir da dor real:

1. A taxa média ativa (3,48% ao mês) é maior que a de portabilidade (2,74%) e a com garantia (1,93%), mas o trabalhador não enxerga essa distância no contrato dele.
2. Proposta de portabilidade costuma chegar como parcela menor, sem mostrar juros totais, prazo novo nem CET, o que pode esconder alongamento da dívida.
3. Quem tem vários contratos não consegue comparar todos de uma vez nem guardar o resumo para conferir com calma.

Soluções comparadas:

| Solução | Veredito | Motivo |
|---|---|---|
| Painel com KPIs oficiais datados, termômetro das três taxas e simulador Price com economia mensal e total (adotada) | Adotada | Liga o dado oficial do MTE ao contrato da pessoa e mostra a conta aberta, sem prometer aprovação. |
| Ranking de bancos com proposta de portabilidade e link de contratação | Descartada | Viraria vitrine comercial, exigiria taxa por instituição atualizada e criaria conflito com o caráter educativo e gratuito. |
| Calculadora genérica de empréstimo sem os dados do programa | Descartada | Não responde se a taxa atual está acima da média do Crédito do Trabalhador, que é a pergunta central. |
| Alerta recorrente de queda de taxa média a cada novo balanço do MTE | Adiada | Depende de curadoria contínua do balanço e de canal de aviso; entra depois que o frescor de 45 dias estiver operando sem falha. |

Teste de suposição: Suposição: mostrar a economia total em reais, e não só a parcela nova, muda a decisão. Teste: sessão guiada com trabalhadores que têm consignado, pedindo que digam se portariam e por quê, antes e depois do simulador. Limiar declarado como hipótese: pelo menos 7 em 10 citam a economia total ou o CET na segunda resposta. Abaixo disso, o destaque da economia total é revisto.

## Classificação de Kano (A158)

Origem declarada: hipótese registrada a partir do README e das funcionalidades reais do repositório, sem amostra de clientes e sem coeficiente de satisfação ou de insatisfação inventado. Coeficiente só entra quando houver o par de perguntas funcional e disfuncional aplicado a amostra real. Regra: funcionalidade Obrigatória incompleta reprova o lançamento; Indiferente ou Reversa não entram sem justificativa registrada.

| Funcionalidade | Classe de Kano | Justificativa |
|---|---|---|
| Fonte e data em cada número oficial | Obrigatória | Sem procedência, o painel vira opinião sobre dinheiro alheio e perde a confiança que sustenta a decisão. |
| Simulador de portabilidade pela tabela Price com economia mensal e total | Obrigatória | É a tarefa principal; parcela sem juros totais induz a erro. |
| Aviso de que simulação não é proposta e de conferir o CET | Obrigatória | Ausência gera expectativa de aprovação e risco de contratação mal informada. |
| Termômetro comparando as três taxas médias | Unidimensional | Quanto mais clara a distância entre taxas, mais rápido o trabalhador percebe se está acima da média. |
| Cenários do mesmo contrato nas três taxas com taxa anual | Unidimensional | Melhora a comparação proporcionalmente à clareza dos cenários. |
| Contratos via CSV local analisados em lote | Atrativa | Quem tem vários contratos não espera esse recurso e se encanta ao ver todos de uma vez, sem enviar dado. |
| Presets das médias oficiais no simulador | Atrativa | Reduz digitação e erro de taxa, surpresa boa para quem não sabe a taxa nova. |
| Tema visual alternativo comemorativo | Indiferente | Não altera compreensão da taxa nem da economia. |
| Envio dos contratos para servidor para gerar proposta | Reversa | Contraria a promessa local e cria risco de vazamento de dado financeiro; presença piora a experiência. |
