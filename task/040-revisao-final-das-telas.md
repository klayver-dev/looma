# 040 - Revisar o celular, o tema claro e os fluxos completos

**Branch:** `test/revisar-telas-e-testar-fluxos-completos`

**Contexto:**

Com tudo pronto, falta conferir o conjunto. Figma: página Celular inteira e as seções Tema claro (2:70282 e 2:70290). Regras: VIS-02, VIS-08, decisão 42.

**O que fazer:**

- Comparar cada tela com o Figma no celular e no tema claro, e corrigir as diferenças.
- Criar os testes dos fluxos principais do admin e do dev.
- Atualizar o `README.md` com o jeito de rodar.

**Como validar:**

- Nenhuma tela rola para o lado em 390 px.
- Tipos, lint, testes e build passam.
- O fluxo criar, aprovar, iniciar, finalizar e ver no ranking funciona do começo ao fim.
