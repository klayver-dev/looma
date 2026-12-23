# Tarefas

Quem pode criar e editar está em [06-pessoas.md](06-pessoas.md). Os status estão em [03-fluxo.md](03-fluxo.md).

## Campos do formulário

| Campo | Obrigatório | Valores |
| --- | --- | --- |
| Tarefa | Sim | Texto de 15 a 80 caracteres |
| Camada | Não | `[APP]`, `[WEB]`, `[BO]`, `[API]`, `[V2]` |
| Tipo | Sim | Melhoria, Feature, Bug, Ajuste |
| Descrição | Sim; em Ajuste, não | Texto formatado e imagens, no modelo do tipo |
| Projeto | Sim | Projetos ativos que a pessoa pode ver |
| SP | Sim, escolhido por quem cria; não aparece em projeto pessoal | Escala em [04-pontos.md](04-pontos.md) |
| Prioridade | Sim | Alta, Média, Baixa; já vem como Média |
| Responsável | Sim | Pessoas ativas; já vem com quem está criando |

O sistema preenche sozinho: ID, criador, status inicial, data de criação e data de conclusão.

## Nome e camada

| Código | Regra | Origem |
| --- | --- | --- |
| TAR-01 | O nome tem de 15 a 80 caracteres. | Atual |
| TAR-02 | O nome começa com letra maiúscula. | Atual |
| TAR-03 | O nome não termina com ponto final. | Atual |
| TAR-04 | O nome é digitado sem `[prefixo]`. | Atual |
| TAR-05 | A camada é opcional e vira o prefixo na exibição: `[APP] Nome da tarefa`. | Atual |
| TAR-06 | O prefixo não conta no limite de 80 caracteres, e espaços no início e no fim são removidos antes de validar. | Proposta |
| TAR-13 | Cada tarefa tem um ID. | Decidida |
| TAR-22 | O ID é um número sequencial, como `#42`, que nunca muda nem é reaproveitado. É o mesmo número que aparece na branch. | Proposta |

| Nome digitado | Resultado |
| --- | --- |
| `Criar tela de login com biometria` | Válido |
| `Corrigir login` | Inválido: menos de 15 caracteres |
| `criar tela de login com biometria` | Inválido: começa com minúscula |
| `Criar tela de login com biometria.` | Inválido: ponto final |
| `[APP] Criar tela de login` | Inválido: o prefixo vem do campo Camada |

## Tipo

As definições abaixo são propostas, para não haver dúvida na hora de escolher.

| Tipo | Quando usar |
| --- | --- |
| Feature | Algo que ainda não existe |
| Melhoria | Algo que existe e funciona, mas vai ficar melhor |
| Bug | Algo que deveria funcionar e não funciona |
| Ajuste | Mudança pequena e pontual: texto, cor, configuração |

## Prioridade

| Código | Regra | Origem |
| --- | --- | --- |
| TAR-19 | Toda tarefa tem uma prioridade. | Decidida |
| TAR-20 | As prioridades são Alta, Média e Baixa. A tarefa nasce como Média. | Proposta |
| TAR-21 | O admin define e muda a prioridade. Quem cria a tarefa também escolhe. | Proposta |

## Descrição

| Código | Regra | Origem |
| --- | --- | --- |
| TAR-07 | O campo já abre com os rótulos do tipo escolhido. | Decidida |
| TAR-08 | Em Feature, Melhoria e Bug, todos os rótulos do modelo precisam ter texto. | Decidida |
| TAR-25 | Em Ajuste, a descrição é livre e opcional, sem rótulos. | Decidida |
| TAR-26 | Ao trocar o tipo, o modelo muda e o que já foi escrito fica no começo do campo. | Proposta |
| TAR-23 | Fora do Ajuste, o campo nunca fica vazio: se a pessoa apagar tudo, os rótulos voltam na hora. | Decidida |
| TAR-24 | Se a pessoa apagar só um rótulo, ele volta no lugar dele quando ela sai do campo, sem mexer no resto do texto. | Proposta |
| TAR-10 | Deixar só os rótulos, sem texto, equivale a descrição vazia. | Proposta |
| TAR-14 | A descrição aceita uma ou mais imagens, em qualquer tipo. Elas são opcionais. | Decidida |
| TAR-15 | A descrição aceita títulos, negrito, listas, listas dentro de listas, caixas de marcar e trechos de código. | Proposta |
| TAR-16 | A imagem pode ser colada, arrastada ou escolhida do computador, em PNG, JPG ou WebP, com até 10 MB. | Proposta |

### Modelos da descrição

**Feature e Melhoria**

```text
Contexto:
O que fazer:
Como validar:
```

- **Contexto:** por que a tarefa existe e qual é a situação hoje.
- **O que fazer:** o que precisa ser entregue.
- **Como validar:** como conferir que ficou pronto.

**Bug**

```text
Onde:
O que acontece:
O que deveria acontecer:
Como reproduzir:
```

**Ajuste:** texto livre, sem modelo.

Regras removidas: `TAR-09`, `TAR-17` e `TAR-18` (versão antiga dos modelos por tipo).

## Edição e exclusão

| Código | Regra | Origem |
| --- | --- | --- |
| TAR-11 | Editar uma tarefa passa pelas mesmas validações da criação. | Proposta |
| TAR-12 | Excluir uma tarefa pede confirmação e só o admin pode fazer. Para desistir dela mantendo o histórico, usa-se o status Cancelada. Tarefa concluída não pode ser excluída. | Proposta |
