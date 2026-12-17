import { describe, expect, it } from "vitest";

import { parseInline, parseMarkdown } from "./markdown";

describe("parseInline", () => {
  it("separa negrito, código, link e imagem", () => {
    expect(
      parseInline("Use **já** o `npm i` em https://a.com/x. ![Tela](/f/1)"),
    ).toEqual([
      { kind: "text", text: "Use " },
      { kind: "bold", text: "já" },
      { kind: "text", text: " o " },
      { kind: "code", text: "npm i" },
      { kind: "text", text: " em " },
      { kind: "link", text: "https://a.com/x", url: "https://a.com/x" },
      { kind: "text", text: ". " },
      { kind: "image", text: "Tela", url: "/f/1" },
    ]);
  });

  it("não cria link com outro protocolo nem HTML", () => {
    const text = "[a](javascript:alert(1)) <b>b</b>";
    expect(parseInline(text)).toEqual([{ kind: "text", text }]);
  });
});

describe("parseMarkdown (TAR-15)", () => {
  it("mantém as quebras de linha e separa os parágrafos", () => {
    const blocks = parseMarkdown("Contexto: a\nb\n\nO que fazer: c");
    expect(blocks.map(({ kind }) => kind)).toEqual(["paragraph", "paragraph"]);
    expect(blocks[0]).toMatchObject({ lines: [[{}], [{}]] });
  });

  it("lê listas dentro de listas e caixas de marcar", () => {
    const [list] = parseMarkdown("- [x] pai\n  - filho\n- [ ] outro");
    expect(list).toMatchObject({
      ordered: false,
      items: [
        { checked: true, children: { items: [{ checked: null }] } },
        { checked: false, children: null },
      ],
    });
  });

  it("lê título, lista numerada e código sem fechar", () => {
    const blocks = parseMarkdown("## Título\n1. um\n2. dois\n```ts\nconst a = 1;");
    expect(blocks).toMatchObject([
      { kind: "heading" },
      { kind: "list", ordered: true, items: [{}, {}] },
      { kind: "code", text: "const a = 1;" },
    ]);
  });
});
