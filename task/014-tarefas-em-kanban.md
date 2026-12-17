# 014 - Criar a visão das tarefas em Kanban

**Branch:** `feat/criar-visao-de-tarefas-em-kanban`

**Contexto:**

No Kanban, arrastar o cartão faz o mesmo que os botões da tarefa. Figma: Desktop, Tarefas em Kanban (2:46904) e do dev (10:71467). Regras: TEL-39, FLX-02, FLX-07, FLX-17, FLX-20. Endpoint: `/tasks/{number}/status`.

**O que fazer:**

- Criar as colunas por status com a quantidade.
- Permitir arrastar só para onde a pessoa pode mover.
- Desfazer o movimento se a API recusar.

**Como validar:**

- O dev não consegue arrastar a tarefa de outra pessoa.
- O admin não inicia a tarefa de outra pessoa arrastando.
- Dá para mover o cartão com o teclado.
