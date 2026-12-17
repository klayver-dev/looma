# 011 - Criar a tela Tarefas em lista

**Branch:** `feat/criar-tela-de-tarefas-em-lista`

**Contexto:**

É a tela principal de trabalho. Figma: Desktop, Tarefas em lista (2:46104) e do dev (10:70925); Celular 2:58536. Regras: TEL-04, TEL-05, TEL-16, TEL-24, TEL-25, TEL-38, TEL-40. Endpoints: `/tasks`, `/tasks/counts`, `/tasks/export`.

**O que fazer:**

- Criar a tela com as abas de status, a busca e a tabela de tarefas.
- Criar o seletor Lista, Kanban e Cartões.
- Mostrar ao admin o aviso de tarefas esperando aprovação.

**Como validar:**

- A tela abre com as tarefas de todos, com Bug de prioridade Alta primeiro.
- O número de cada aba bate com a lista filtrada.
- O dev não vê tarefa pessoal dos outros nem o botão Exportar.
