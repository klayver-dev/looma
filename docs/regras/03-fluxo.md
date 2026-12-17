# Fluxo da tarefa

Toda tarefa tem um status. Os nomes e as cores abaixo são os iniciais, com base nos que uso hoje no monday. O admin muda em Configurações.

## Status

| Status | Cor | Significado | No monday hoje |
| --- | --- | --- | --- |
| Aguardando aprovação | Amarelo | Criada por dev, o admin ainda não avaliou | Aguardando |
| Recusada | Vermelho | O admin não aprovou | Não tem |
| A fazer | Cinza | Liberada, ainda não começou | S/S |
| Iniciada | Azul | O dev está fazendo, com o tempo contando | Iniciado |
| Concluída | Verde | O dev finalizou, pontos contados | Concluído |
| Cancelada | Marrom | Não será feita | Cancelado |

"Parado" e "Aguardando deploy" não são usados.

```text
A fazer → Iniciada → Concluída
```

## Regras

| Código | Regra | Origem |
| --- | --- | --- |
| FLX-01 | Tarefa criada por admin nasce em A fazer; criada por dev, em Aguardando aprovação. | Proposta |
| FLX-02 | Depois de aprovada, o admin pode mover a tarefa de A fazer em diante para qualquer status, inclusive voltar ou pular etapas. Para Iniciada, vale `FLX-20`. | Proposta |
| FLX-03 | Ao entrar em Concluída, o sistema grava a data de conclusão. | Proposta |
| FLX-04 | Ao sair de Concluída (tarefa reaberta), a data de conclusão é apagada. | Proposta |
| FLX-06 | Cada mudança de status fica registrada com data, hora e quem mudou. | Proposta |
| FLX-07 | O dev só inicia e finaliza as próprias tarefas. Iniciar leva para Iniciada; finalizar leva para Concluída. | Decidida |
| FLX-08 | O próprio dev conclui as tarefas dele ao finalizar, sem aprovação do admin nem do GitHub. | Decidida |
| FLX-09 | Só o admin reabre tarefa. Os pontos seguem `PTS-04`. | Proposta |
| FLX-10 | Só o admin cancela. | Proposta |
| FLX-11 | O cliente não participa do fluxo. Ele aprova antes de a tarefa ser criada ou quando vê o resultado em homologação. | Decidida |
| FLX-12 | Ajuste pedido pelo cliente na homologação vira uma tarefa nova, do tipo Ajuste, com SP próprio. | Decidida |
| FLX-20 | O admin não inicia a tarefa de outra pessoa. Só o responsável inicia. | Decidida |
| FLX-21 | Tarefa cancelada também pode ser reaberta, e volta para A fazer. | Decidida |

## Status configuráveis

| Código | Regra | Origem |
| --- | --- | --- |
| FLX-13 | Os nomes e as cores dos status são cadastrados em Configurações, sem mexer no código. | Decidida |
| FLX-14 | Só o admin cria e edita status. | Proposta |
| FLX-15 | Os seis status iniciais têm função fixa: dá para mudar nome e cor, mas não apagar. | Proposta |
| FLX-16 | Um status novo conta como A fazer ou como Iniciada. Em um que conta como Iniciada, o tempo continua correndo. | Proposta |
| FLX-17 | O responsável ou o admin troca a tarefa entre status que contam como o mesmo, no modal ou arrastando no Kanban. | Proposta |
| FLX-18 | Apagar um status criado devolve as tarefas dele para o status com que ele contava. | Proposta |
| FLX-19 | Não existem dois status com o mesmo nome. | Proposta |

Regra removida: `FLX-05` (marca Bloqueada).

Antes de finalizar, o dev confere o "Como validar" da descrição. Se o admin achar problema em uma tarefa concluída, ele reabre e os pontos saem do ranking até ela ser concluída de novo.

## Aprovação

Tarefa criada por dev só entra no fluxo depois que o admin aprova.

```text
Dev cria → Aguardando aprovação → aprovada → A fazer
                                → recusada → Recusada → dev corrige e reenvia
```

| Código | Regra | Origem |
| --- | --- | --- |
| APR-01 | O dev pode criar tarefa, mas ela precisa ser aprovada pelo admin. | Decidida |
| APR-02 | Tarefa criada por admin não passa por aprovação. | Proposta |
| APR-03 | O dev escolhe o SP ao criar a tarefa. Na aprovação, o admin vê o SP e só aprova ou recusa, sem precisar escolher nada. | Decidida |
| APR-04 | Enquanto não é aprovada, a tarefa não pode ser transferida, não tem branch e não entra nos pontos pendentes. A exceção é `PES-21`. | Proposta |
| APR-05 | Para recusar, o admin informa o motivo, e o dev vê esse motivo na tarefa. | Decidida |
| APR-06 | O dev pode editar a tarefa que criou enquanto ela está Aguardando aprovação ou Recusada. Depois de aprovada, só o admin edita. | Proposta |
| APR-07 | Tarefa recusada pode ser corrigida e reenviada, e volta para Aguardando aprovação. | Decidida |
| APR-08 | Tarefa não aprovada só aparece para quem criou e para os admins. | Proposta |
| APR-09 | O histórico guarda quem aprovou ou recusou e quando. | Proposta |
