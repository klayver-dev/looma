import type { StreakSettings } from "@/types/api";
import { goalText } from "@/utils/streak";

export type WeekDay = StreakSettings["countingDays"][number];

/** Dias da semana, de segunda a domingo. */
export const WEEK_DAY_OPTIONS: readonly {
  value: WeekDay;
  label: string;
  name: string;
}[] = [
  { value: "mon", label: "Seg", name: "segunda" },
  { value: "tue", label: "Ter", name: "terça" },
  { value: "wed", label: "Qua", name: "quarta" },
  { value: "thu", label: "Qui", name: "quinta" },
  { value: "fri", label: "Sex", name: "sexta" },
  { value: "sat", label: "Sáb", name: "sábado" },
  { value: "sun", label: "Dom", name: "domingo" },
];

const days = new Intl.ListFormat("pt-BR", { type: "conjunction" });

/** A meta por extenso: pelo menos 1 tarefa por dia, de segunda a sexta. */
export function streakSettingsText(settings: StreakSettings): string {
  const goal = goalText(settings);
  if (settings.period === "week") return goal;

  const counting = WEEK_DAY_OPTIONS.filter(({ value }) =>
    settings.countingDays.includes(value),
  );
  if (counting.length === 0) return goal;
  if (counting.length === 7) return `${goal}, todos os dias`;
  const key = counting.map(({ value }) => value).join();
  if (key === "mon,tue,wed,thu,fri") return `${goal}, de segunda a sexta`;
  const names = days.format(counting.map(({ name }) => name));
  return `${goal}, ${counting.length === 1 ? "só no dia" : "nos dias"}: ${names}`;
}
