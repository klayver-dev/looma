# 032 - Criar o cadastro de projeto e de cliente

**Branch:** `feat/criar-modal-de-cadastrar-projeto-e-cliente`

**Contexto:**

O admin cria e edita projetos. Figma: Desktop, Criar projeto (2:55815), Editar projeto (18:36695), Arquivar projeto (18:39217) e Cadastrar cliente (18:39470). Regras: PRJ-02, PRJ-04 a PRJ-08, PRJ-12, PRJ-20, PRJ-21. Endpoints: `/projects`, `/clients`.

**O que fazer:**

- Criar o formulário com logo, cliente ou pessoal, nome e descrição.
- Pôr Cadastrar cliente como última opção da lista.
- Criar o editar e o arquivar.

**Como validar:**

- Nome repetido no mesmo cliente não passa.
- Logo acima de 2 MB ou em outro formato é recusada.
- Projeto arquivado some do formulário de tarefa.
