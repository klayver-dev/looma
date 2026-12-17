import { z } from "zod";

import type { Points } from "@/types/api";
import { missingLabels } from "@/utils/task-description";

export const POINTS = [1, 2, 3, 5, 8, 13] as const satisfies Points[];
export const TASK_TYPES = [
  "feature",
  "improvement",
  "bug",
  "adjustment",
] as const;
export const PRIORITIES = ["high", "medium", "low"] as const;

/** TAR-01 a TAR-06 */
export const taskNameSchema = z
  .string()
  .trim()
  .min(15, "O nome precisa ter pelo menos 15 caracteres.")
  .max(80, "O nome passa de 80 caracteres.")
  .regex(/^[^[]/, "Tire o prefixo do nome e escolha a camada no campo dela.")
  .regex(/^\p{Lu}/u, "O nome precisa começar com letra maiúscula.")
  .regex(/[^.]$/, "Tire o ponto final do nome.");

/** TAR-08 e TAR-10 */
export const descriptionSchema = z
  .string()
  .trim()
  .max(20_000, "A descrição passa de 20 mil caracteres.")
  .superRefine((text, context) => {
    const missing = missingLabels(text);
    if (missing.length)
      context.addIssue({
        code: "custom",
        message: `Preencha na descrição: ${missing.join(", ")}.`,
      });
  });

export const taskSchema = z.object({
  name: taskNameSchema,
  layer: z.string().nullish(),
  type: z.enum(TASK_TYPES),
  description: descriptionSchema,
  projectId: z.string().min(1, "Escolha o projeto."),
  version: z.number().int().min(1).optional(),
  points: z.literal(POINTS).nullish(),
  priority: z.enum(PRIORITIES).optional(),
  assigneeId: z.string().optional(),
});

/** Os campos que a edição muda. */
export const taskUpdateSchema = taskSchema.omit({ assigneeId: true }).partial();

/**
 * O formulário sabe qual projeto é pessoal, e só o de cliente exige SP (PTS-01).
 */
export const taskFormSchema = (needsPoints: (projectId: string) => boolean) =>
  taskSchema.superRefine(({ projectId, points }, context) => {
    if (projectId && !points && needsPoints(projectId))
      context.addIssue({
        code: "custom",
        path: ["points"],
        message: "Escolha o SP.",
      });
  });

export const DESCRIPTION_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const DESCRIPTION_IMAGE_LIMIT = 10 * 1024 * 1024;

/** TAR-16. Devolve a mensagem do problema, ou `null` se a imagem serve. */
export function imageProblem({ type, size }: Pick<File, "type" | "size">) {
  if (!DESCRIPTION_IMAGE_TYPES.includes(type))
    return "A imagem precisa ser PNG, JPG ou WebP.";
  if (size > DESCRIPTION_IMAGE_LIMIT) return "A imagem passa de 10 MB.";
  return null;
}

/** PRL-03 */
export const pullRequestUrlSchema = z
  .string()
  .trim()
  .max(500, "O link passa de 500 caracteres.")
  .regex(/^https:\/\/[^\s/]+\.[^\s]+$/, "O link precisa começar com https://");

export const pullRequestsSchema = z.object({
  pullRequestUrls: z
    .array(pullRequestUrlSchema)
    .max(10, "Coloque até 10 links."),
});

/** Campos de link do formulário. Os vazios são ignorados (PRL-02). */
export const pullRequestLinksSchema = z.object({
  links: z
    .array(
      z.object({
        url: z
          .string()
          .trim()
          .superRefine((url, context) => {
            const result = pullRequestUrlSchema.safeParse(url);
            if (url && !result.success)
              context.addIssue({
                code: "custom",
                message: result.error.issues[0].message,
              });
          }),
      }),
    )
    .max(10, "Coloque até 10 links."),
});

/** Tempo digitado em horas. Devolve em segundos, como a API guarda (TMP-11). */
export const timeSchema = z.object({
  hours: z
    .string()
    .trim()
    .regex(/^\d+([.,]\d+)?$/, "Informe o tempo em horas.")
    .transform((text) => Math.round(Number(text.replace(",", ".")) * 3600)),
});

export const rejectSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, "Escreva o motivo.")
    .max(1000, "O motivo passa de 1.000 caracteres."),
});
