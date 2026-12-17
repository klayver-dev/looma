# 019 - Criar o transferir, cancelar, excluir e reabrir

**Branch:** `feat/criar-transferir-cancelar-e-excluir-tarefa`

**Contexto:**

São as outras ações da tarefa. Figma: Desktop, Transferir (18:26102), Cancelar (18:26659), Excluir (18:27199) e Alterar tempo (18:28343). Regras: PES-04, PES-08, PES-09, PES-18, FLX-09, FLX-10, FLX-21, TAR-12, TMP-11, TMP-18. Endpoints: `/transfer`, `/cancel`, `/reopen`, `/time`.

**O que fazer:**

- Criar a troca de responsável no modal.
- Criar as confirmações de cancelar e excluir, e o Reabrir.
- Criar o modal de alterar o tempo, só para o admin.

**Como validar:**

- Transferir tarefa iniciada devolve ela para A fazer com o tempo zerado.
- Tarefa concluída não mostra Excluir.
- Com o tempo contando, Alterar não aparece.
