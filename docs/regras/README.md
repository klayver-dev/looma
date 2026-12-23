# Regras de negócio: Looma

Ferramenta para gerenciar as tarefas dos meus projetos pessoais e dos meus clientes, com base na parte do monday que eu já uso: criar tarefa, passar para um dev, acompanhar o andamento, contabilizar pontos (SP) com ranking e medir o tempo gasto.

**Situação:** rascunho em planejamento. Ainda não há código nem tecnologia definida.

## Arquivos

| Arquivo | O que define |
| --- | --- |
| [01-clientes-e-projetos.md](01-clientes-e-projetos.md) | Como o trabalho é organizado |
| [02-tarefas.md](02-tarefas.md) | Campos, validações e padrão da descrição |
| [03-fluxo.md](03-fluxo.md) | Status, quem pode mudar e aprovação de tarefas |
| [04-pontos.md](04-pontos.md) | Escala de SP, contagem dos pontos e ranking |
| [05-decisoes-em-aberto.md](05-decisoes-em-aberto.md) | O que falta decidir e o que já foi decidido |
| [06-pessoas.md](06-pessoas.md) | Níveis admin e dev, responsável e transferência |
| [07-telas.md](07-telas.md) | Lista, filtros, modal, aba PRs e ranking |
| [08-branch.md](08-branch.md) | Nome da branch e link da PR |
| [09-tempo.md](09-tempo.md) | Iniciar, finalizar e o tempo gasto |
| [10-acesso.md](10-acesso.md) | Cadastro, time e convite |
| [11-integracoes.md](11-integracoes.md) | O Claude dentro do Looma |

## Como ler as regras

Cada regra tem um código fixo (ex.: `TAR-03`), para ser citada em tarefas, testes e código. Código de regra removida não é reaproveitado.

A coluna **Origem** indica de onde a regra veio:

- **Atual:** já funciona assim no formulário "Criar tarefa" que uso hoje.
- **Decidida:** pedida ou confirmada por mim.
- **Proposta:** sugestão que ainda precisa ser confirmada.

## Fora da primeira versão

Decidido:

- Sprints

Proposta:

- Acesso do cliente
- Integração com monday, Slack e GitHub
- Comentários na tarefa
- Subtarefas e dependências entre tarefas
- Cobrança e emissão de nota
