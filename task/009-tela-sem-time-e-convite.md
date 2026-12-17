# 009 - Criar a tela de quem ainda não está em um time

**Branch:** `feat/criar-tela-de-pessoa-sem-time`

**Contexto:**

Quem não tem time não vê nada além do convite. Figma: Desktop, Sem time (2:57180) e Celular (2:69206). Regras: ACE-03, ACE-06, ACE-07, ACE-10. Endpoints: `/me/invitations`.

**O que fazer:**

- Criar a tela de espera, com e sem convite.
- Permitir aceitar e recusar.
- Levar quem está sem time para ela em qualquer endereço interno.

**Como validar:**

- Aceitar leva ao Dashboard como dev.
- Recusar mantém a pessoa na tela, sem o convite.
- Sem time, abrir `/tarefas` volta para esta tela.
