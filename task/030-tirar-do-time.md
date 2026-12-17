# 030 - Criar o tirar do time e a passagem das tarefas

**Branch:** `feat/criar-modal-de-tirar-do-time`

**Contexto:**

Ao sair alguém, as tarefas pendentes vão para outro dev. Figma: Desktop, Tirar do time (18:30793) e Tirar do time, passar tarefas (18:41809). Regras: PES-14, PES-19 a PES-21, ACE-12. Endpoint: `/team/members/{personId}/removal`.

**O que fazer:**

- Criar a confirmação com a quantidade de tarefas pendentes.
- Criar o segundo modal para escolher quem recebe.

**Como validar:**

- Com tarefas pendentes, não dá para concluir sem escolher alguém.
- Sem pendentes, o segundo modal não aparece.
- O último admin não pode ser tirado.
