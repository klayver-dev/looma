# 001 - Aplicar as cores, a fonte e os temas do Figma

**Branch:** `feat/cores-fontes-e-temas`

**Contexto:**

O projeto ainda usa as cores padrão do shadcn. O Figma define as cores dos temas escuro e claro, as cores das etiquetas e os estilos de texto em Inter. Figma: Componentes, quadro Fundação (2:70063). Regras: VIS-01, VIS-02, CFG-07.

**O que fazer:**

- Passar as variáveis de cor do Figma para o `globals.css`, nos dois temas.
- Ligar essas cores às variáveis que os componentes do shadcn já usam.
- Trocar a fonte para Inter e deixar o tema escuro como inicial, sem piscar ao abrir.

**Como validar:**

- A página abre no escuro com o fundo `#0c0c0d` e a fonte Inter.
- Trocando para o claro, o fundo vira `#f6f6f7` e os textos continuam legíveis.
