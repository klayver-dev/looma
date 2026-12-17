import { describe, expect, it } from "vitest";

import { projectFormSchema } from "./project-schema";

const project = {
  name: " Loja virtual ",
  personal: false,
  clientId: "c1",
  description: "",
};

describe("formulário de projeto", () => {
  it("tira os espaços e deixa a descrição vazia como nula", () => {
    expect(projectFormSchema.parse(project)).toEqual({
      ...project,
      name: "Loja virtual",
      description: null,
    });
  });

  it("exige o cliente só quando o projeto não é pessoal (PRJ-02)", () => {
    const withoutClient = { ...project, clientId: null };
    expect(projectFormSchema.safeParse(withoutClient).success).toBe(false);
    expect(
      projectFormSchema.safeParse({ ...withoutClient, personal: true }).success,
    ).toBe(true);
  });

  it("exige o nome", () => {
    expect(
      projectFormSchema.safeParse({ ...project, name: "  " }).success,
    ).toBe(false);
  });
});
