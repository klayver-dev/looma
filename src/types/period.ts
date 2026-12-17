import type { Day } from "@/utils/dates";

/** Opções de período das telas, como aparecem no endereço. */
export type PeriodKind = "tudo" | "mes" | "semana" | "datas";

export interface DayRange {
  /** `null` é desde o início do sistema. */
  from: Day | null;
  /** Último dia, incluído. */
  to: Day;
}
