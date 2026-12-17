import { z } from "zod";

import type { Color } from "@/types/api";

export const COLORS = [
  "gray",
  "blue",
  "cyan",
  "green",
  "yellow",
  "orange",
  "red",
  "pink",
  "purple",
  "brown",
] as const satisfies Color[];

export const WEEK_DAYS = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
] as const;

export const preferencesSchema = z.object({
  theme: z.enum(["light", "dark", "system"]),
  menuCollapsed: z.boolean(),
  tasksView: z.enum(["list", "kanban", "cards"]),
  tableDensity: z.enum(["default", "compact"]),
});

export const statusSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Digite o nome do status.")
    .max(30, "O nome passa de 30 caracteres."),
  color: z.enum(COLORS),
  function: z.enum(["todo", "in_progress"]),
});

export const streakSchema = z.object({
  tasks: z.number().int().min(1).max(50),
  period: z.enum(["day", "week"]),
  countingDays: z
    .array(z.enum(WEEK_DAYS))
    .min(1, "Pelo menos um dia precisa contar."),
});

export const dayOffSchema = z
  .object({
    personId: z.string().nullable(),
    reason: z
      .string()
      .trim()
      .min(1, "Escreva o motivo.")
      .max(40, "O motivo passa de 40 caracteres."),
    from: z.iso.date("Escolha o primeiro dia."),
    to: z.iso.date("Escolha o último dia."),
  })
  .refine((value) => value.to >= value.from, {
    path: ["to"],
    message: "O último dia não pode ser antes do primeiro.",
  });
