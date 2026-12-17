# 034 - Criar a linha do tempo das versões do projeto

**Branch:** `feat/criar-versoes-do-projeto`

**Contexto:**

Todo projeto começa na v1 e pode ganhar outras. Figma: Desktop, Versões do projeto (18:36290), Criar versão (18:32076) e Marcar versão como lançada (18:32679). Regras: PRJ-13 a PRJ-16, TEL-45. Endpoints: `/projects/{projectId}/versions`.

**O que fazer:**

- Criar a linha do tempo com a entrega de cada versão.
- Criar o modal de versão nova e o de marcar como lançada.

**Como validar:**

- A tarefa nova entra na versão mais recente.
- Lançar com tarefas pendentes avisa, mas deixa.
- Versão lançada mostra a data e não pode ser lançada de novo.
