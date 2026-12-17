import { z } from "zod";

export const nameSchema = z
  .string()
  .trim()
  .min(1, "Preencha o nome.")
  .max(80, "O nome passa de 80 caracteres.");

export const emailSchema = z
  .string()
  .trim()
  .max(254, "Digite um e-mail válido.")
  .regex(/^\S+@\S+\.\S+$/, "Digite um e-mail válido.");

/** ACE-22 */
export const passwordSchema = z
  .string()
  .min(6, "A senha precisa ter pelo menos 6 caracteres.")
  .max(128, "A senha passa de 128 caracteres.")
  .regex(/\p{Lu}/u, "A senha precisa ter uma letra maiúscula.")
  .regex(/\d/, "A senha precisa ter um número.")
  .regex(/[^\p{L}\d\s]/u, "A senha precisa ter um símbolo.");

/** Opcional. Aceita a máscara do campo e devolve só os números, ou `null`. */
export const whatsappSchema = z
  .string()
  .nullish()
  .transform((value) => value?.replace(/\D/g, "") || null)
  .refine(
    (value) => value === null || /^\d{10,11}$/.test(value),
    "Digite o WhatsApp com DDD e número.",
  );

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  whatsapp: whatsappSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Digite a senha."),
});

export const profileSchema = z.object({
  name: nameSchema,
  whatsapp: whatsappSchema,
});

export const recoverySchema = z.object({
  email: emailSchema,
  channel: z.enum(["email", "whatsapp"]),
});

export const recoveryCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "O código tem 6 números."),
});

export const newPasswordSchema = z
  .object({ newPassword: passwordSchema, confirmation: z.string() })
  .refine((value) => value.newPassword === value.confirmation, {
    path: ["confirmation"],
    message: "As duas senhas não são iguais.",
  });
