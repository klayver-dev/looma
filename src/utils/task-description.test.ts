import { describe, expect, it } from "vitest";

import {
  changeTemplate,
  descriptionTemplate,
  missingLabels,
  restoreLabels,
} from "@/utils/task-description";

const FULL =
  "Contexto: o login falha.\n\nO que fazer: corrigir.\n\nComo validar: entrar.";
const BUG =
  "Onde: login.\n\nO que acontece: trava.\n\nO que deveria acontecer: entrar.\n\nComo reproduzir: abrir.";

describe("missingLabels", () => {
  it("aceita a descrição com os rótulos do tipo preenchidos", () => {
    expect(missingLabels("feature", FULL)).toEqual([]);
    expect(missingLabels("improvement", FULL)).toEqual([]);
    expect(missingLabels("bug", BUG)).toEqual([]);
  });

  it("trata só os rótulos como descrição vazia (TAR-10)", () => {
    expect(missingLabels("feature", descriptionTemplate("feature"))).toEqual([
      "Contexto",
      "O que fazer",
      "Como validar",
    ]);
    expect(missingLabels("bug", descriptionTemplate("bug"))).toEqual([
      "Onde",
      "O que acontece",
      "O que deveria acontecer",
      "Como reproduzir",
    ]);
  });

  it("aponta só o que falta", () => {
    expect(missingLabels("feature", FULL.replace(" corrigir.", ""))).toEqual([
      "O que fazer",
    ]);
  });

  it("não exige nada no ajuste (TAR-25)", () => {
    expect(missingLabels("adjustment", "")).toEqual([]);
  });
});

describe("restoreLabels", () => {
  it("volta com os rótulos se a pessoa apagar tudo (TAR-23)", () => {
    expect(restoreLabels("bug", "  \n")).toBe(descriptionTemplate("bug"));
  });

  it.each(["Contexto:", "O que fazer:", "Como validar:"])(
    "devolve %s sem perder o texto (TAR-24)",
    (label) => {
      const restored = restoreLabels("feature", FULL.replace(label, ""));
      const order = ["Contexto:", "O que fazer:", "Como validar:"].map((item) =>
        restored.indexOf(item),
      );

      expect(order).not.toContain(-1);
      expect(order).toEqual([...order].sort((a, b) => a - b));
      for (const text of ["o login falha.", "corrigir.", "entrar."])
        expect(restored).toContain(text);
    },
  );

  it("não muda a descrição completa nem o texto livre", () => {
    expect(restoreLabels("feature", FULL)).toBe(FULL);
    expect(restoreLabels("adjustment", "Trocar a cor")).toBe("Trocar a cor");
  });
});

describe("changeTemplate (TAR-26)", () => {
  it("troca o modelo quando nada foi escrito", () => {
    const template = descriptionTemplate("feature");
    expect(changeTemplate(template, "feature", "bug")).toBe(
      descriptionTemplate("bug"),
    );
    expect(changeTemplate(template, "feature", "adjustment")).toBe("");
    expect(changeTemplate("", "adjustment", "feature")).toBe(template);
  });

  it("guarda o que já foi escrito", () => {
    const changed = changeTemplate(
      "Contexto: o login falha.\n\nO que fazer: \n\nComo validar: ",
      "feature",
      "bug",
    );
    expect(changed).toBe(
      `Contexto: o login falha.\n\n${descriptionTemplate("bug")}`,
    );
    expect(changeTemplate(changed, "bug", "feature")).toBe(
      "Contexto: o login falha.\n\nO que fazer:\n\nComo validar: ",
    );
  });

  it("vai para ajuste e volta sem perder nada", () => {
    const free = changeTemplate(BUG, "bug", "adjustment");
    expect(changeTemplate(free, "adjustment", "bug")).toBe(BUG);
  });
});
