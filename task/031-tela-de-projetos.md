# 031 - Criar a tela Projetos em cartões e tabela

**Branch:** `feat/criar-tela-de-projetos`

**Contexto:**

O admin vê o andamento de cada projeto. Figma: Desktop, Projetos (2:54836) e Componentes, Cartão de projeto (2:70274). Regras: TEL-43, TEL-47, PRJ-17, PRJ-18. Endpoint: `/projects/stats`.

**O que fazer:**

- Criar o resumo geral do topo.
- Criar os cartões e a tabela, com busca e filtro de cliente.

**Como validar:**

- A porcentagem ignora recusadas, canceladas e as que esperam aprovação.
- Projeto pessoal mostra a tag Pessoal.
- O dev não abre a tela.
