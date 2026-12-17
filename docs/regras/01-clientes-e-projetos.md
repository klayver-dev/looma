# Clientes e projetos

```text
Pessoal ou Cliente
└── Projeto
    └── Tarefa
```

Exemplo: Cliente X → Backoffice → `[BO] Criar filtro de pedidos por data`

## Regras

| Código | Regra | Origem |
| --- | --- | --- |
| PRJ-01 | Toda tarefa pertence a um único projeto. | Atual |
| PRJ-02 | O projeto é pessoal ou de um cliente. Projeto de cliente exige informar qual é o cliente. | Proposta |
| PRJ-03 | Um cliente pode ter vários projetos; um projeto tem no máximo um cliente. | Proposta |
| PRJ-04 | O nome do projeto não se repete dentro do mesmo cliente, nem entre os projetos pessoais. | Proposta |
| PRJ-05 | Um projeto está ativo ou arquivado. Só projetos ativos aparecem ao criar tarefa. | Proposta |
| PRJ-06 | Arquivar o projeto mantém as tarefas e os pontos no histórico. | Proposta |
| PRJ-07 | Projeto com tarefas não pode ser excluído, só arquivado. A mesma regra vale para cliente com projetos. | Proposta |
| PRJ-08 | Só o admin cria projeto. | Decidida |
| PRJ-09 | Só o admin edita e arquiva projetos e cadastra clientes. | Proposta |
| PRJ-10 | Projeto pessoal só aparece para o dono (`PES-12`). | Decidida |
| PRJ-20 | Ao criar o projeto, o cliente é escolhido em uma lista. A última opção cadastra um cliente novo ali mesmo. | Decidida |
| PRJ-12 | O projeto pode ter uma foto ou logo, opcional. Aceita PNG, JPG ou WebP, com até 2 MB. | Decidida |
| PRJ-11 | Tarefas de projeto pessoal aparecem com a tag Pessoal. | Decidida |
| PRJ-21 | O projeto pessoal é sempre de quem cria. Como só o admin cria projeto, o dev não tem projeto pessoal. | Decidida |
| PRJ-22 | O dev vê o nome de todos os clientes, porque filtra por eles. | Decidida |

## Versões

| Código | Regra | Origem |
| --- | --- | --- |
| PRJ-13 | Todo projeto começa na v1 e pode ganhar v2, v3 e assim por diante. | Decidida |
| PRJ-14 | Da v2 em diante, o admin diz o que muda: só visual, só funções, ou visual e funções. | Proposta |
| PRJ-15 | Cada tarefa pertence a uma versão. A tarefa nova entra na versão mais recente, e quem cria pode escolher outra. | Proposta |
| PRJ-16 | O admin marca a versão como lançada, e o sistema guarda a data. Se houver tarefa pendente, ele é avisado, mas pode lançar mesmo assim. | Proposta |

## Entrega

| Código | Regra | Origem |
| --- | --- | --- |
| PRJ-17 | O sistema mostra a porcentagem de tarefas entregues de cada projeto. | Decidida |
| PRJ-18 | A conta é: tarefas Concluídas dividido pelas A fazer, Iniciadas e Concluídas. Aguardando aprovação, Recusada e Cancelada ficam de fora. | Proposta |
| PRJ-19 | Está no projeto quem tem tarefa nele. Não existe cadastro separado de participantes. | Proposta |

## Campos

**Cliente:** nome (obrigatório) e situação (ativo ou arquivado).

**Projeto:** nome (obrigatório), pessoal ou cliente (obrigatório), dono (só em projeto pessoal), descrição e logo (opcionais), versões e situação (ativo ou arquivado).

Os projetos que aparecem no formulário atual são Backoffice, Force e Leader. A lista pode ter outros e será cadastrável.
