# Fluxo da tarefa

Toda tarefa tem um status. Os nomes e as cores abaixo são os iniciais, com base nos que uso hoje no monday. O admin muda em Configurações.

## Status

| Status | Cor | Significado | No monday hoje |
| --- | --- | --- | --- |
| A fazer | Cinza | Liberada, ainda não começou | S/S |
| Iniciado | Azul | O dev está fazendo, com o tempo contando | Iniciado |
| Parado | Vermelho | Travou no meio | Parado |
| Aguardando | Laranja | Espera alguém, como a revisão da PR ou o teste | Aguardando |
| Aguardando deploy | Ciano | Terminada, falta subir para homologação | Aguardando deploy |
| Concluído | Verde | O dev finalizou, pontos contados | Concluído |
| Cancelado | Marrom | Não será feita | Cancelado |

```text
A fazer → Iniciado → Aguardando → Aguardando deploy → Concluído
```

O caminho acima é o comum, mas não é obrigatório: dá para finalizar a partir de qualquer etapa que conta como Iniciado.

No resto das regras, "Iniciada", "Concluída", e "Cancelada" são a tarefa nesses status.

## Regras

| Código | Regra | Origem |
| --- | --- | --- |
| FLX-01 | Toda tarefa nasce em A fazer, criada por admin ou por dev. | Decidida |
| FLX-02 | Depois de aprovada, o admin pode mover a tarefa de A fazer em diante para qualquer status, inclusive voltar ou pular etapas. Para Iniciada, vale `FLX-20`. | Proposta |
| FLX-03 | Ao entrar em Concluída, o sistema grava a data de conclusão. | Proposta |
| FLX-04 | Ao sair de Concluída (tarefa reaberta), a data de conclusão é apagada. | Proposta |
| FLX-06 | Cada mudança de status fica registrada com data, hora e quem mudou. | Proposta |
| FLX-07 | O dev só inicia e finaliza as próprias tarefas. Iniciar leva para Iniciada; finalizar leva para Concluída. | Decidida |
| FLX-08 | O próprio dev conclui as tarefas dele ao finalizar, sem aprovação do admin nem do GitHub. | Decidida |
| FLX-09 | Só o admin reabre tarefa. Os pontos seguem `PTS-04`. | Proposta |
| FLX-10 | O admin cancela qualquer tarefa. O dev cancela a que ele criou, enquanto ela está em A fazer. | Proposta |
| FLX-11 | O cliente não participa do fluxo. Ele aprova antes de a tarefa ser criada ou quando vê o resultado em homologação. | Decidida |
| FLX-12 | Ajuste pedido pelo cliente na homologação vira uma tarefa nova, do tipo Ajuste, com SP próprio. | Decidida |
| FLX-20 | O admin não inicia a tarefa de outra pessoa. Só o responsável inicia. | Decidida |
| FLX-21 | Tarefa cancelada também pode ser reaberta, e volta para A fazer. | Decidida |

## Status configuráveis

| Código | Regra | Origem |
| --- | --- | --- |
| FLX-13 | Os nomes e as cores dos status são cadastrados em Configurações, sem mexer no código. | Decidida |
| FLX-14 | Só o admin cria e edita status. | Proposta |
| FLX-15 | Quatro status têm função fixa: A fazer, Iniciado, Concluído e Cancelado. Dá para mudar nome e cor, mas não apagar. | Proposta |
| FLX-22 | O time já começa com Parado, Aguardando e Aguardando deploy, que contam como Iniciado. | Decidida |
| FLX-16 | Um status novo conta como A fazer ou como Iniciada. Em um que conta como Iniciada, o tempo continua correndo. | Proposta |
| FLX-17 | O responsável ou o admin troca a tarefa entre status que contam como o mesmo, no modal ou arrastando no Kanban. | Proposta |
| FLX-18 | Apagar um status criado devolve as tarefas dele para o status com que ele contava. | Proposta |
| FLX-19 | Não existem dois status com o mesmo nome. | Proposta |

Regra removida: `FLX-05` (marca Bloqueada).

Antes de finalizar, o dev confere o "Como validar" da descrição. Se o admin achar problema em uma tarefa concluída, ele reabre e os pontos saem do ranking até ela ser concluída de novo.

## Aprovação

Está **desligada**: o dev cria a tarefa e já pode começar (`APR-10`). As regras de `APR-01` a `APR-09` só valem se ela for ligada de novo.

```text
Dev cria → Aguardando aprovação → aprovada → A fazer
                                → recusada → Recusada → dev corrige e reenvia
```

| Código | Regra | Origem |
| --- | --- | --- |
| APR-10 | O time só usa a aprovação se tiver os status Aguardando aprovação e Recusado. O time começa sem eles. | Decidida |
| APR-01 | O dev pode criar tarefa, mas ela precisa ser aprovada pelo admin. | Decidida |
| APR-02 | Tarefa criada por admin não passa por aprovação. | Proposta |
| APR-03 | O dev escolhe o SP ao criar a tarefa. Na aprovação, o admin vê o SP e só aprova ou recusa, sem precisar escolher nada. | Decidida |
| APR-04 | Enquanto não é aprovada, a tarefa não pode ser transferida, não tem branch e não entra nos pontos pendentes. A exceção é `PES-21`. | Proposta |
| APR-05 | Para recusar, o admin informa o motivo, e o dev vê esse motivo na tarefa. | Decidida |
| APR-06 | O dev pode editar a tarefa que criou até ela ser concluída ou cancelada. O SP, só o admin muda (`PTS-10`). Vale também com a aprovação desligada. | Decidida |
| APR-07 | Tarefa recusada pode ser corrigida e reenviada, e volta para Aguardando aprovação. | Decidida |
| APR-08 | Tarefa não aprovada só aparece para quem criou e para os admins. | Proposta |
| APR-09 | O histórico guarda quem aprovou ou recusou e quando. | Proposta |
