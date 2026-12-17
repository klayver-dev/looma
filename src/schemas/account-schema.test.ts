import { describe, expect, it } from "vitest";

import { passwordSchema, whatsappSchema } from "@/schemas/account-schema";

const firstError = (result: { error?: { issues: { message: string }[] } }) =>
  result.error?.issues[0].message;

describe("senha (ACE-22)", () => {
  it.each([
    ["Ab@1", "A senha precisa ter pelo menos 6 caracteres."],
    ["abcde@1", "A senha precisa ter uma letra maiúscula."],
    ["Abcdef@", "A senha precisa ter um número."],
    ["Abcdef1", "A senha precisa ter um símbolo."],
    // Acento é letra, não símbolo.
    ["Maçãã1", "A senha precisa ter um símbolo."],
  ])("recusa %s", (password, message) => {
    expect(firstError(passwordSchema.safeParse(password))).toBe(message);
  });

  it("aceita a senha completa", () => {
    expect(passwordSchema.safeParse("Looma@1").success).toBe(true);
  });
});

describe("WhatsApp (ACE-26)", () => {
  it("guarda só os números e aceita ficar vazio", () => {
    expect(whatsappSchema.parse("(11) 90000-0000")).toBe("11900000000");
    expect(whatsappSchema.parse("")).toBeNull();
  });

  it("recusa número incompleto", () => {
    expect(whatsappSchema.safeParse("(11) 9000").success).toBe(false);
  });
});
