# Tempo gasto

O dev inicia a tarefa, o sistema conta o tempo até ele finalizar, e depois ele vê quanto gastou em cada uma.

```text
Iniciar → contando → Finalizar
```

## Regras

| Código | Regra | Origem |
| --- | --- | --- |
| TMP-01 | Quando o responsável clica em Iniciar, a tarefa vai para Iniciada e o tempo começa a contar. | Decidida |
| TMP-02 | O tempo conta até o dev finalizar a tarefa. | Decidida |
| TMP-03 | O dev vê quanto tempo gastou em cada tarefa. | Decidida |
| TMP-06 | O dev só inicia e finaliza. Ele não pausa nem altera o tempo. | Decidida |
| TMP-11 | Só o admin pode alterar o tempo de uma tarefa. | Decidida |
| TMP-14 | Toda alteração de tempo fica no histórico, com quem mudou, o valor antigo e o novo. | Proposta |
| TMP-15 | O tempo é corrido: conta do início ao fim, incluindo noite e fim de semana, sem pausa. | Decidida |
| TMP-16 | O dev pode ter várias tarefas iniciadas ao mesmo tempo, sem limite. Cada uma conta o próprio tempo. | Decidida |
| TMP-17 | Ao finalizar, aparece um modal com o tempo gasto na tarefa. | Decidida |
| TMP-08 | Voltar para A fazer ou cancelar para o tempo. | Proposta |
| TMP-09 | Ao transferir uma tarefa já iniciada, ela volta para A fazer e o tempo de quem recebeu começa do zero. O tempo de quem passou fica guardado para o admin ver. | Decidida |
| TMP-10 | Se a tarefa for reaberta e iniciada de novo, o tempo novo soma com o anterior. | Proposta |
| TMP-12 | O tempo não muda os pontos nem a posição no ranking. | Proposta |
| TMP-13 | O dev vê as tarefas dos outros, mas só o próprio tempo. O admin vê o tempo de todos. | Decidida |
| TMP-18 | O admin só altera o tempo de uma tarefa quando ele está parado. | Decidida |

Regras removidas: `TMP-04` (pausar), `TMP-05` (uma tarefa por vez) e `TMP-07` (tempo em validação).

## Exemplo

| Momento | Ação | Tempo |
| --- | --- | --- |
| Segunda, 09:00 | Inicia | 0h |
| Segunda, 14:00 | Finaliza | 5h |

Com tempo corrido, quem inicia às 17h e finaliza às 10h do dia seguinte fica com 17h. Se precisar, o admin corrige.

Com tarefas em paralelo, os tempos se sobrepõem: duas tarefas feitas juntas das 9h às 12h marcam 3h cada uma. Por isso o sistema não soma os tempos como se fossem horas trabalhadas.
