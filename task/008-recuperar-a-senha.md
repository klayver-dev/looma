# 008 - Criar as telas de recuperar a senha por código

**Branch:** `feat/criar-telas-de-recuperar-senha`

**Contexto:**

Quem esqueceu a senha recebe um código de 6 números. Figma: Desktop, Esqueci a senha (2:56920), Digitar o código (2:57010) e Senha nova (2:57081). Regras: ACE-21, ACE-24, ACE-25, ACE-28. Endpoints: `/auth/password-recovery`.

**O que fazer:**

- Criar os três passos: pedir, digitar o código e criar a senha.
- Deixar escolher entre e-mail e WhatsApp, e enviar de novo.

**Como validar:**

- A mensagem é a mesma para e-mail com e sem conta.
- Código errado mostra erro, e depois de 5 erros fica bloqueado.
- No fim, a pessoa volta para Entrar.
