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

export const rejectSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, "Escreva o motivo.")
    .max(1000, "O motivo passa de 1.000 caracteres."),
});
