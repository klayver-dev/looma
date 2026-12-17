import { describe, expect, it } from "vitest";

import { pullRequestUrlSchema, taskNameSchema } from "@/schemas/task-schema";

describe("nome da tarefa", () => {
  it.each([
    ["Corrigir login", "O nome precisa ter pelo menos 15 caracteres."],
    [
      "criar tela de login com biometria",
      "O nome precisa começar com letra maiúscula.",
    ],
    ["Criar tela de login com biometria.", "Tire o ponto final do nome."],
    [
      "[APP] Criar tela de login",
      "Tire o prefixo do nome e escolha a camada no campo dela.",
    ],
    [`C${"a".repeat(80)}`, "O nome passa de 80 caracteres."],
  ])("recusa %s", (name, message) => {
    const messages = taskNameSchema
      .safeParse(name)
      .error?.issues.map((issue) => issue.message);
    expect(messages?.[0]).toBe(message);
  });

  it("tira os espaços das pontas antes de validar (TAR-06)", () => {
    expect(taskNameSchema.parse("  Criar tela de login com biometria ")).toBe(
      "Criar tela de login com biometria",
    );
  });
});

it.each([
  ["https://github.com/dono/projeto/pull/1", true],
  ["http://github.com/dono/projeto/pull/1", false],
  ["javascript:alert(1)", false],
  ["https://semponto", false],
])("link da PR %s (PRL-03)", (url, valid) => {
  expect(pullRequestUrlSchema.safeParse(url).success).toBe(valid);
});
