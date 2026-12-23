import { z } from "zod";

export const accessKeySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Digite um nome.")
    .max(40, "O nome passa de 40 caracteres."),
});
