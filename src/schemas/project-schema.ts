import { z } from "zod";

export const clientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Digite o nome do cliente.")
    .max(80, "O nome passa de 80 caracteres."),
});

export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Preencha o nome do projeto.")
    .max(80, "O nome passa de 80 caracteres."),
  personal: z.boolean(),
  clientId: z.string().nullable(),
  description: z
    .string()
    .trim()
    .max(2000, "A descrição passa de 2.000 caracteres.")
    .nullish()
    .transform((value) => value || null),
});

export const versionSchema = z.object({
  changes: z.enum(["visual", "features", "visual_and_features"]),
});

/** No formulário, projeto que não é pessoal precisa de um cliente (PRJ-02). */
export const projectFormSchema = projectSchema.refine(
  ({ personal, clientId }) => personal || Boolean(clientId),
  { path: ["clientId"], message: "Escolha o cliente." },
);
