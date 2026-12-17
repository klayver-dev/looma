import type { StreakDay, StreakGoal } from "@/types/api";
import type { Day } from "@/utils/dates";
import { plural } from "@/utils/text";

/** 3 dias ou 1 semana. */
export const streakText = (count: number, { period }: StreakGoal) =>
  period === "day"
    ? plural(count, "dia", "dias")
    : plural(count, "semana", "semanas");

export const goalText = ({ tasks, period }: StreakGoal) =>
  `pelo menos ${plural(tasks, "tarefa", "tarefas")} por ${period === "day" ? "dia" : "semana"}`;

/** O que falta para manter o fogo aceso agora (RNK-11). */
export function todayText(
  week: readonly StreakDay[],
  goal: StreakGoal,
  today: Day,
): string {
  const byWeek = goal.period === "week";
  if (byWeek && week.every(({ counts }) => !counts))
    return "Folga: o fogo não apaga.";
  const now = week.find(({ day }) => day === today);
  if (!byWeek && now && !now.counts) return "Hoje não conta para o fogo.";

  const done = byWeek
    ? week.reduce((total, { deliveries }) => total + deliveries, 0)
    : (now?.deliveries ?? 0);
  const left = goal.tasks - done;
  if (left <= 0) return `Meta ${byWeek ? "da semana" : "de hoje"} feita.`;
  return `${left === 1 ? "Falta" : "Faltam"} ${plural(left, "tarefa", "tarefas")} ${byWeek ? "nesta semana" : "hoje"}.`;
}

export type StreakDayState = "met" | "missed" | "off" | "today" | "future";

/** Como o dia aparece na semana (TEL-72). */
export function streakDayState(
  { day, deliveries, counts, goalMet }: StreakDay,
  { period }: StreakGoal,
  today: Day,
): StreakDayState {
  // Fora dos dias que contam, e na meta por semana, basta ter entregado.
  if (goalMet || ((period === "week" || !counts) && deliveries > 0))
    return "met";
  if (!counts) return "off";
  if (day === today) return "today";
  return day < today ? "missed" : "future";
}
