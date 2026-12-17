# 020 - Criar o mural de entregas da aba PRs

**Branch:** `feat/criar-mural-de-prs`

**Contexto:**

Cada tarefa finalizada vira uma mensagem, no estilo do Slack. Figma: Desktop, PRs (2:51749) e do dev (10:74637); Celular 2:64211. Regras: TEL-27 a TEL-34, TEL-68 a TEL-70. Endpoints: `/deliveries`, `/deliveries/days`.

**O que fazer:**

- Criar as mensagens com quem finalizou, tarefa, links e resumo.
- Separar por dia, com a lista para pular de dia.
- Carregar mais entregas ao descer.

**Como validar:**

- A entrega mais recente fica no topo.
- Tarefa sem link mostra "Sem PR."
- O link abre em outra aba e a tarefa abre o modal.
