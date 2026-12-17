"use client";

import { useSession } from "@/contexts/session-context";
import { usePeriod } from "@/hooks/use-period";
import { FIRST_PAGE } from "@/hooks/use-table-state";
import { useUrlState } from "@/hooks/use-url-state";
import type { TimeFilters } from "@/types/time-filters";

/** A tela de tempo abre desde o início do sistema. */
const KINDS = ["tudo", "mes", "semana", "datas"] as const;

/** Pessoa, projeto e período da tela de tempo, guardados no endereço. */
export function useTimeFilters() {
  const { isAdmin } = useSession();
  const [params, update] = useUrlState();
  const period = usePeriod(KINDS);
  // O dev só vê o próprio tempo, então o filtro de pessoa não vale para ele.
  const personId = isAdmin ? (params.get("pessoa") ?? "") : "";
  const projectId = params.get("projeto") ?? "";

  const filters: TimeFilters = {
    from: period.range.from ?? undefined,
    to: period.range.to,
    assigneeId: personId || undefined,
    projectId: projectId || undefined,
  };

  return {
    period,
    personId,
    projectId,
    filters,
    setPerson: (pessoa: string) => update({ pessoa, ...FIRST_PAGE }),
    setProject: (projeto: string) => update({ projeto, ...FIRST_PAGE }),
  };
}
