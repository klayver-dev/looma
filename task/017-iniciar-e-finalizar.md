# 017 - Criar o iniciar e o finalizar da tarefa

**Branch:** `feat/criar-iniciar-e-finalizar-tarefa`

**Contexto:**

O tempo conta do iniciar até o finalizar. Figma: Desktop, Finalizar tarefa (2:51171). Regras: TEL-18, TEL-21, TEL-22, TMP-01 a TMP-17, PRL-01 a PRL-03, PRL-10, PRL-11. Endpoints: `/start`, `/finish`, `/pull-requests`.

**O que fazer:**

- Criar o botão Iniciar, que vira Finalizar, com o tempo correndo.
- Criar o modal de finalizar com tempo, pontos e os links das PRs.
- Permitir corrigir os links depois.

**Como validar:**

- Só o responsável vê Iniciar.
- Link que não começa com `https://` não passa, e sem link também finaliza.
- Arrastar para Concluída no Kanban abre esse modal.
