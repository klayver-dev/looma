# 007 - Criar as telas de entrar e de criar conta

**Branch:** `feat/criar-telas-de-entrar-e-criar-conta`

**Contexto:**

São a porta de entrada do Looma. Figma: Desktop, Entrar (2:56713) e Criar conta (2:56829); Celular 2:68945 e 2:68993. Regras: VIS-03, VIS-07, ACE-02, ACE-14, ACE-22, ACE-23, ACE-26. Endpoints: `/auth/login`, `/auth/register`, `/auth/google`.

**O que fazer:**

- Criar o painel da marca ao lado do formulário.
- Criar os formulários com validação e os botões do Google.
- Mostrar os quatro requisitos da senha sendo cumpridos enquanto a pessoa digita.

**Como validar:**

- E-mail ou senha errados mostram uma mensagem só, sem dizer qual.
- Senha sem maiúscula, número ou símbolo não passa.
- E-mail repetido avisa que já existe conta.
