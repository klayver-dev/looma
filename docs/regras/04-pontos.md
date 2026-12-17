# Pontos (SP)

SP é a sigla de Story Points: os pontos que medem o tamanho de cada tarefa.

Os pontos servem para os devs compararem a produção entre si e verem quem está na frente. Não são usados para cobrar cliente.

## Escala

| SP | Estimativa |
| --- | --- |
| 1 | Menos de 2 horas |
| 2 | Meio dia |
| 3 | Um dia |
| 5 | 2 a 3 dias |
| 8 | 5 dias |
| 13 | Duas semanas |

A lista do print é cortada no 13; falta confirmar se existe valor acima.

## Regras de contagem

| Código | Regra | Origem |
| --- | --- | --- |
| PTS-01 | Toda tarefa de cliente aprovada tem um SP, escolhido na escala. Tarefa pessoal não tem SP. Não há valor livre. | Atual |
| PTS-02 | Os pontos só são ganhos quando a tarefa entra em Concluída, ou seja, na hora em que o dev finaliza, e sempre por inteiro. | Proposta |
| PTS-03 | Os pontos contam no período da data de conclusão, não no da criação. | Proposta |
| PTS-04 | Tarefa reaberta perde os pontos. Ao ser concluída de novo, eles contam na nova data. | Proposta |
| PTS-05 | Tarefa cancelada vale zero e não entra como pendente. | Proposta |
| PTS-06 | Todos os tipos contam pontos, inclusive Bug. O total pode ser separado por tipo. | Decidida |
| PTS-07 | O SP de tarefa concluída não pode ser alterado. Para corrigir, é preciso reabrir. | Proposta |
| PTS-08 | Ao escolher 13, o sistema sugere dividir a tarefa, mas não impede. | Proposta |
| PTS-09 | Os pontos vão para quem é o responsável no momento da conclusão. Quem criou ou transferiu não ganha nada. | Decidida |
| PTS-10 | Quem cria a tarefa escolhe o SP. Depois de criada, só o admin pode mudar. | Decidida |
| PTS-11 | Toda mudança de SP fica no histórico, com quem mudou, o valor antigo e o novo. | Proposta |
| PTS-12 | Bug causado pelo próprio dev que vai corrigir recebe um SP mais baixo. Se o dev colocar um valor alto, o admin muda. | Decidida |

## Ranking

| Código | Regra | Origem |
| --- | --- | --- |
| RNK-01 | O ranking ordena os devs pelos pontos entregues. | Decidida |
| RNK-02 | O ranking abre no mês atual e recomeça do zero todo mês. Nada é apagado. | Decidida |
| RNK-06 | Dá para filtrar o ranking por semana, por mês ou pelas datas que a pessoa quiser, desde o início do sistema. | Decidida |
| RNK-03 | No empate, as pessoas dividem a mesma posição. | Proposta |
| RNK-04 | Tarefas de projeto pessoal não dão pontos e não entram no ranking nem nos totais. | Decidida |
| RNK-07 | O foguinho conta a sequência de dias em que a pessoa finalizou pelo menos 1 tarefa por dia. | Decidida |
| RNK-10 | A meta do foguinho é mudada em Configurações: quantas tarefas, e se é por dia ou por semana. | Decidida |
| RNK-11 | Quem não bate a meta volta para zero. O dia ou a semana de agora só conta como falha depois que termina. | Proposta |
| RNK-12 | Na meta por dia, o admin escolhe quais dias contam. O padrão é de segunda a sexta. Nos outros dias, o fogo não apaga nem aumenta. | Proposta |
| RNK-15 | Feriado e férias não apagam o fogo. | Decidida |
| RNK-16 | Na meta por semana, a semana só é pulada se todos os dias que contam forem folga. | Proposta |
| RNK-13 | Ao mudar a meta, a sequência de todos é recalculada com a regra nova, usando as entregas antigas. | Proposta |
| RNK-14 | Só contam para o foguinho as tarefas de cliente. | Proposta |
| RNK-08 | A sequência não dá pontos nem muda a posição no ranking. | Proposta |
| RNK-09 | No empate, quem chegou primeiro àquela pontuação aparece na frente e fica com o lugar no pódio. | Proposta |
| RNK-05 | Ao lado dos pontos aparece a quantidade de tarefas concluídas. | Proposta |

**Por que `PTS-10` existe:** como há competição, inflar o SP seria a forma mais fácil de subir no ranking. Por isso o dev escolhe o SP só na criação, e o admin vê o valor antes de aprovar.

## Totais

| Total | Cálculo |
| --- | --- |
| Pontos entregues | Soma do SP das tarefas concluídas no período |
| Pontos pendentes | Soma do SP das tarefas em A fazer e Iniciada |
| Velocidade | Média de pontos entregues nas últimas 4 semanas completas |

A semana vai de segunda a domingo. Os totais podem ser filtrados por pessoa, cliente, projeto, tipo e período. Os pontos pendentes por pessoa ajudam a ver quem está sobrecarregado antes de transferir.

## Exemplo

Semana de 07/12/2026 a 13/12/2026, só tarefas de cliente:

| Tarefa | SP | Responsável | Situação | Entregues | Pendentes |
| --- | --- | --- | --- | --- | --- |
| A | 3 | Dev 1 | Concluída em 08/12 | 3 | 0 |
| B | 5 | Dev 2 (transferida do Dev 1) | Concluída em 10/12 | 5 | 0 |
| C | 8 | Dev 1 | Iniciada | 0 | 8 |
| D | 2 | Dev 2 | Cancelada | 0 | 0 |
| **Total** | | | | **8** | **8** |

Ranking da semana: 1º Dev 2, com 5 pontos; 2º Dev 1, com 3 pontos.
