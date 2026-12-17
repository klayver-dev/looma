# Pessoas

No começo só eu uso, como admin, mas o sistema já nasce preparado para mais de um dev.

## Campos

Nome, e-mail, foto, nível (admin ou dev) e situação (ativa ou inativa). Sem foto, aparecem as iniciais.

O cadastro e o convite para o time estão em [10-acesso.md](10-acesso.md). As regras abaixo valem para quem já está no time.

## Níveis

| Ação | Admin | Dev | Origem |
| --- | --- | --- | --- |
| Criar e arquivar projeto | Sim | Não | Decidida |
| Ver as próprias tarefas | Sim | Sim | Decidida |
| Ver as tarefas de outra pessoa, clicando na foto | Sim | Sim, só de projetos de cliente | Decidida |
| Pegar a branch | Qualquer tarefa | Só das próprias tarefas | Decidida |
| Transferir tarefa | Qualquer tarefa | Só das próprias tarefas | Decidida |
| Convidar pessoas para o time | Sim | Não | Decidida |
| Cadastrar clientes | Sim | Não | Proposta |
| Criar tarefa | Sim | Sim, com aprovação do admin | Decidida |
| Aprovar ou recusar tarefa | Sim | Não | Decidida |
| Editar tarefa | Qualquer tarefa | Só a que criou e ainda não foi aprovada | Proposta |
| Cancelar e excluir tarefa | Sim | Não | Proposta |
| Escolher o SP ao criar a tarefa | Sim | Sim | Decidida |
| Mudar o SP depois de criada | Sim | Não | Decidida |
| Iniciar tarefa | Só as próprias tarefas | Só as próprias tarefas | Decidida |
| Alterar o tempo gasto | Sim | Não | Decidida |
| Ver o tempo gasto | De todos | Só o próprio | Decidida |
| Finalizar tarefa | Qualquer tarefa | Só as próprias tarefas | Decidida |
| Outras mudanças de status, como reabrir | Qualquer tarefa | Não | Proposta |
| Ver o ranking | Sim | Sim | Proposta |

"Próprias tarefas" são aquelas em que a pessoa é a responsável.

## Regras

| Código | Regra | Origem |
| --- | --- | --- |
| PES-01 | O sistema aceita mais de uma pessoa. | Decidida |
| PES-02 | Toda tarefa guarda quem criou e quem é o responsável. Podem ser pessoas diferentes. | Decidida |
| PES-03 | Quem cria pode colocar outra pessoa como responsável. | Decidida |
| PES-04 | A tarefa pode ser transferida para outra pessoa depois de aprovada (`APR-04`) e antes de ser finalizada ou cancelada. | Decidida |
| PES-05 | Cada tarefa tem um só responsável por vez. | Proposta |
| PES-06 | O criador nunca muda, mesmo quando a tarefa é transferida. | Proposta |
| PES-07 | Se ninguém for escolhido, o responsável é quem criou. | Proposta |
| PES-08 | O dev transfere só as próprias tarefas; o admin transfere qualquer uma. | Decidida |
| PES-09 | Transferir não muda o SP. Se a tarefa estava Iniciada, ela volta para A fazer (`TMP-09`). | Decidida |
| PES-10 | Pessoa inativa não recebe tarefas novas, mas continua no histórico. | Proposta |
| PES-11 | Cada pessoa entra com o próprio login. O sistema usa isso para saber o nível dela e registrar quem fez cada ação. | Proposta |
| PES-12 | Projeto pessoal e suas tarefas só aparecem para o dono. Tarefas de cliente aparecem para todos do time, menos as ainda não aprovadas (`APR-08`). | Decidida |
| PES-13 | Toda pessoa tem um nível: admin ou dev. | Decidida |
| PES-14 | Precisa existir pelo menos um admin ativo. | Proposta |
| PES-15 | O admin também pode ser responsável por tarefas, ganhar pontos e aparecer no ranking. | Decidida |
| PES-16 | A transferência vale na hora, sem a outra pessoa precisar aceitar. | Decidida |
| PES-17 | Cada transferência fica no histórico: de quem, para quem, quando e quem fez. | Proposta |
| PES-18 | Tarefa de projeto pessoal não pode ser transferida: o responsável é sempre o dono. | Decidida |
| PES-19 | Ao tirar alguém do time, o admin confirma e, em seguida, abre um modal para ele escolher para qual dev vão as tarefas pendentes dessa pessoa. | Decidida |
| PES-20 | As tarefas pessoais de quem sai do time ficam guardadas, sem ninguém ver, e voltam se a pessoa voltar. | Decidida |
| PES-21 | As tarefas não aprovadas de quem sai vão junto com as pendentes para o dev escolhido. Se a pessoa também criou a tarefa, o admin pode corrigir e reenviar. | Decidida |

Cliente não acessa o sistema na primeira versão (proposta).

## Exemplo

1. O admin cria a tarefa e coloca o Dev 1 como responsável.
2. O Dev 1 está com muita coisa e transfere a tarefa para o Dev 2.
3. A tarefa sai da lista do Dev 1 e aparece na do Dev 2. O admin continua como criador.
4. O Dev 2 clica em Iniciar e o tempo começa a contar.
5. Quando termina, ele finaliza e cola o link da PR. A tarefa fica Concluída e aparece na aba PRs. Os pontos vão para o Dev 2 (`PTS-09`).
