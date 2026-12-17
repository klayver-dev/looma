import { describe, expect, it } from "vitest";

import { taskFormSchema } from "./task-schema";

const VALID = {
  name: "Criar tela de entrada",
  type: "feature",
  description: "Contexto: a\n\nO que fazer: b\n\nComo validar: c",
  projectId: "cliente",
};
const schema = taskFormSchema((id) => id === "cliente");

describe("taskFormSchema", () => {
  it("exige SP em projeto de cliente e dispensa no pessoal", () => {
    expect(schema.safeParse(VALID).error?.issues[0].message).toBe(
      "Escolha o SP.",
    );
    expect(schema.safeParse({ ...VALID, points: 3 }).success).toBe(true);
    expect(schema.safeParse({ ...VALID, projectId: "pessoal" }).success).toBe(
      true,
    );
  });

  it("mostra os outros erros junto com o do SP", () => {
    const { error } = schema.safeParse({ ...VALID, name: "curto." });
    expect(error?.issues.map(({ path }) => path[0])).toContain("name");
  });
});
