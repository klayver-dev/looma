# 018 - Criar a aprovação, a recusa e o reenvio da tarefa

**Branch:** `feat/criar-aprovar-e-recusar-tarefa`

**Contexto:**

Tarefa criada por dev só entra no fluxo depois do admin. Figma: Desktop, Aprovar tarefa (18:24358), Recusar tarefa (18:24902) e Tarefa recusada do dev (18:29512). Regras: APR-01 a APR-09. Endpoints: `/approve`, `/reject`, `/resubmit`.

**O que fazer:**

- Criar os botões Aprovar e Recusar para o admin.
- Criar o modal que pede o motivo.
- Mostrar o motivo ao dev, com Editar e Reenviar.

**Como validar:**

- Recusar sem motivo não passa.
- Aprovada, a tarefa vai para A fazer.
- Reenviada, ela volta para Aguardando aprovação.
