# 037 - Criar a meta do foguinho e as folgas

**Branch:** `feat/criar-configuracoes-de-meta-e-folgas`

**Contexto:**

O admin muda a meta e cadastra feriados e férias. Figma: Desktop, Configurações, foguinho (2:56364) e Adicionar folga (18:31869). Regras: RNK-10 a RNK-16, CFG-12, CFG-13. Endpoints: `/settings/streak`, `/settings/days-off`.

**O que fazer:**

- Criar a meta por dia ou por semana e os dias que contam.
- Criar a lista de folgas com adicionar e remover.

**Como validar:**

- O texto de resumo acompanha a meta escolhida.
- Data final antes da inicial não passa.
- Mudar a meta recalcula as sequências.
