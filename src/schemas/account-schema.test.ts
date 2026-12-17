import { describe, expect, it } from "vitest";

import { passwordSchema, registerSchema } from "./account-schema";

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
