# 028 - Criar o convite e os dados de quem está sem time

**Branch:** `feat/criar-modal-de-convidar-para-o-time`

**Contexto:**

O admin convida quem já se cadastrou. Figma: Desktop, Convidar (18:30045), Pessoa sem time (18:30304), Apagar conta (18:30545) e Cancelar convite (18:40091). Regras: TEL-62, ACE-04, ACE-08, ACE-09, ACE-17 a ACE-19. Endpoints: `/team/invitations`, `/team/candidates`.

**O que fazer:**

- Criar o modal de convidar com sugestões.
- Criar o modal da pessoa com convidar, cancelar convite e apagar.

**Como validar:**

- Convidada, a pessoa mostra Convite enviado.
- E-mail sem cadastro avisa para a pessoa se cadastrar antes.
- Apagar pede confirmação.
