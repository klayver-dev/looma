# 038 - Criar a seção Status das Configurações

**Branch:** `feat/criar-configuracoes-de-status`

**Contexto:**

Os nomes e as cores dos status são mudados sem mexer no código. Figma: Desktop, Configurações, status (2:56559), Criar status (18:31491), Editar status (18:31689) e Apagar status (18:39969). Regras: FLX-13 a FLX-19. Endpoints: `/statuses`.

**O que fazer:**

- Criar a lista de status com editar.
- Criar status novo, dizendo se conta como A fazer ou Iniciada.
- Permitir apagar só os criados.

**Como validar:**

- Mudar nome e cor aparece na lista e no Kanban.
- Nome repetido não passa.
- Apagar devolve as tarefas para o status com que ele contava.
