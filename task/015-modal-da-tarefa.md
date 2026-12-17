# 015 - Criar o modal com os dados da tarefa

**Branch:** `feat/criar-modal-de-ver-tarefa`

**Contexto:**

Clicar em uma tarefa abre tudo sobre ela. Figma: Desktop, Tarefa aberta (2:49714), Tarefa concluída (18:27800) e Tarefa a fazer do dev (18:28935). Regras: TEL-08 a TEL-13, BRA-01 a BRA-14, PRL-07. Endpoints: `/tasks/{number}`, `/history`, `/branch`.

**O que fazer:**

- Mostrar descrição formatada, dados, PRs e histórico.
- Criar a área da branch com o botão que copia o comando.
- Dar um link próprio para cada tarefa.

**Como validar:**

- Abrir o link da tarefa 57 abre direto o modal dela.
- Copiar traz `git checkout -b` com camada, nome, projeto e ID.
- O dev não vê o tempo nem a branch da tarefa de outra pessoa.
