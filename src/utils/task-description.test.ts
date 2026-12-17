import { describe, expect, it } from "vitest";

import {
  DESCRIPTION_TEMPLATE,
  missingLabels,
  restoreLabels,
} from "@/utils/task-description";

const FULL =
  "Contexto: o login falha.\n\nO que fazer: corrigir.\n\nComo validar: entrar.";

describe("missingLabels", () => {
  it("aceita a descrição com os três rótulos preenchidos", () => {
    expect(missingLabels(FULL)).toEqual([]);
  });

  it("trata só os rótulos como descrição vazia (TAR-10)", () => {
    expect(missingLabels(DESCRIPTION_TEMPLATE)).toEqual([
      "Contexto",
      "O que fazer",
      "Como validar",
    ]);
  });

  it("aponta só o que falta", () => {
    expect(missingLabels(FULL.replace(" corrigir.", ""))).toEqual([
      "O que fazer",
    ]);
  });
});

describe("restoreLabels", () => {
  it("volta com os três rótulos se a pessoa apagar tudo (TAR-23)", () => {
    expect(restoreLabels("  \n")).toBe(DESCRIPTION_TEMPLATE);
  });

  it.each(["Contexto:", "O que fazer:", "Como validar:"])(
    "devolve %s sem perder o texto (TAR-24)",
    (label) => {
      const restored = restoreLabels(FULL.replace(label, ""));
      const order = ["Contexto:", "O que fazer:", "Como validar:"].map((item) =>
        restored.indexOf(item),
      );

      expect(order).not.toContain(-1);
      expect(order).toEqual([...order].sort((a, b) => a - b));
      for (const text of ["o login falha.", "corrigir.", "entrar."])
        expect(restored).toContain(text);
    },
  );

  it("não muda a descrição completa", () => {
    expect(restoreLabels(FULL)).toBe(FULL);
  });
});
