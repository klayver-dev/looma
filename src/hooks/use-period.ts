"use client";

import { useUrlState } from "@/hooks/use-url-state";
import type { DayRange, PeriodKind } from "@/types/period";
import { toDay, type Day } from "@/utils/dates";
import { parseDay, periodRange } from "@/utils/period";

export interface PeriodState {
  kind: PeriodKind;
  range: DayRange;
  /** Datas digitadas, que podem estar vazias. */
  from: Day | null;
  to: Day | null;
  setKind: (kind: PeriodKind) => void;
  setDates: (changes: { de?: string; ate?: string }) => void;
}

/** Período escolhido na tela. Fica no endereço. O primeiro é o padrão. */
export function usePeriod(kinds: readonly PeriodKind[]): PeriodState {
  const [params, update] = useUrlState();
  const kind = kinds.find((item) => item === params.get("periodo")) ?? kinds[0];
  const from = parseDay(params.get("de"));
  const to = parseDay(params.get("ate"));

  return {
    kind,
    range: periodRange(kind, toDay(new Date()), from, to),
    from,
    to,
    setKind: (next) =>
      update({
        periodo: next === kinds[0] ? null : next,
        de: next === "datas" ? from : null,
        ate: next === "datas" ? to : null,
        pagina: null,
      }),
    setDates: (changes) => update({ ...changes, pagina: null }),
  };
}
