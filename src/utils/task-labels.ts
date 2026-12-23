import type { Points, Priority, TaskType } from "@/types/api";

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  feature: "Feature",
  improvement: "Melhoria",
  bug: "Bug",
  adjustment: "Ajuste",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: "Alta",
  medium: "Média",
  low: "Baixa",
};

export const POINTS_HELP =
  "SP é o tamanho da tarefa. Quem finaliza ganha esses pontos no ranking.";

/** Tamanho de cada SP, em tempo de trabalho. */
const POINTS_SIZES: Record<Points, string> = {
  1: "menos de 2 horas",
  2: "meio dia",
  3: "um dia",
  5: "2 a 3 dias",
  8: "5 dias",
  13: "duas semanas",
};

export const POINTS_OPTIONS = Object.entries(POINTS_SIZES).map(
  ([value, size]) => ({ value, label: `${value} — ${size}` }),
);

const toOptions = <T extends string>(labels: Record<T, string>) =>
  (Object.keys(labels) as T[]).map((value) => ({
    value,
    label: labels[value],
  }));

export const TASK_TYPE_OPTIONS = toOptions(TASK_TYPE_LABELS);
export const PRIORITY_OPTIONS = toOptions(PRIORITY_LABELS);
