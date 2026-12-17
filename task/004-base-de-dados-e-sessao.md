# 004 - Preparar a comunicação com a API e os dados de exemplo

**Branch:** `feat/criar-cliente-da-api-e-dados-de-exemplo`

**Contexto:**

A API é separada e ainda não existe. Até lá, as telas usam dados de exemplo no formato do contrato. Base: `docs/api/openapi.json` e `ARCHITECTURE.md`, seções 3, 4 e 7.

**O que fazer:**

- Criar os tipos do contrato, o cliente da API com tratamento de erros e o TanStack Query.
- Criar a base de exemplo com as pessoas, os projetos e as tarefas do Figma.
- Criar a sessão (`GET /me`) e um jeito de trocar entre admin e dev só nos dados de exemplo.

**Como validar:**

- Nenhuma página ou componente importa dado de exemplo direto.
- Trocar de admin para dev muda o que `GET /me` devolve.
- Com o endereço da API configurado, o exemplo deixa de ser usado.
