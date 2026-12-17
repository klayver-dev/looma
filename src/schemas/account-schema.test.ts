import { describe, expect, it } from "vitest";

import {
  passwordChangeSchema,
  passwordSchema,
  registerSchema,
} from "./account-schema";

const problem = (password: string) =>
  passwordSchema.safeParse(password).error?.issues[0].message;

describe("senha (ACE-22)", () => {
  it.each([
    ["Ab1!", "A senha precisa ter pelo menos 6 caracteres."],
    ["looma@1", "A senha precisa ter uma letra maiúscula."],
    ["Looma@@", "A senha precisa ter um número."],
    ["Looma11", "A senha precisa ter um símbolo."],
  ])("recusa %s", (password, message) => {
    expect(problem(password)).toBe(message);
  });

  it("aceita a que cumpre os quatro requisitos", () => {
    expect(problem("Looma@1")).toBeUndefined();
  });
});

describe("cadastro", () => {
  const account = { name: "Ana", email: "ana@exemplo.com", password: "Looma@1" };

  it("deixa o WhatsApp em branco (ACE-26)", () => {
    expect(registerSchema.parse({ ...account, whatsapp: "" }).whatsapp).toBeNull();
  });

  it("guarda só os números do WhatsApp", () => {
    const { whatsapp } = registerSchema.parse({
      ...account,
      whatsapp: "(11) 90000-0000",
    });
    expect(whatsapp).toBe("11900000000");
  });
});

describe("troca da senha (CFG-03 a CFG-05)", () => {
  const change = (
    hasPassword: boolean,
    currentPassword: string,
    newPassword = "Looma@2",
    confirmation = newPassword,
  ) =>
    passwordChangeSchema(hasPassword)
      .safeParse({ currentPassword, newPassword, confirmation })
      .error?.issues.map(({ path, message }) => [path[0], message]);

  it("pede a senha atual de quem já tem uma", () => {
    expect(change(true, "")).toEqual([
      ["currentPassword", "Digite a senha atual."],
    ]);
    expect(change(true, "Looma@1")).toBeUndefined();
  });

  it("não pede a atual de quem entra só com o Google", () => {
    expect(change(false, "")).toBeUndefined();
  });

  it("recusa a nova igual à atual", () => {
    expect(change(true, "Looma@2")).toEqual([
      ["newPassword", "A nova senha precisa ser diferente da atual."],
    ]);
  });

  it("recusa a repetição diferente", () => {
    expect(change(true, "Looma@1", "Looma@2", "Looma@3")).toEqual([
      ["confirmation", "As duas senhas não são iguais."],
    ]);
  });
});
