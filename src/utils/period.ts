import type { DayRange, PeriodKind } from "@/types/period";
import { startOfMonth, startOfWeek, type Day } from "@/utils/dates";

const IS_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Dia que veio do endereço. Link errado é ignorado. */
export function parseDay(text: string | null): Day | null {
  return text && IS_DAY.test(text) && !Number.isNaN(Date.parse(text))
    ? text
    : null;
}

/** Primeiro e último dia de um período. As datas só valem em "datas". */
export function periodRange(
  kind: PeriodKind,
  today: Day,
  from: Day | null,
  to: Day | null,
): DayRange {
  switch (kind) {
    case "tudo":
      return { from: null, to: today };
    case "mes":
      return { from: startOfMonth(today), to: today };
    case "semana":
      return { from: startOfWeek(today), to: today };
    case "datas":
      return { from, to: to ?? today };
  }
}
