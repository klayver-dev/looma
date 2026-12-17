"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { rankingKeys } from "@/hooks/ranking/ranking-query-keys";
import { rankingService } from "@/services/ranking/ranking-service";
import type { DayRange } from "@/types/period";

/** Pontos do time no período (RNK-01). */
export function useRanking(range: DayRange, enabled = true) {
  return useQuery({
    queryKey: rankingKeys.of(range),
    queryFn: () => rankingService.get(range),
    placeholderData: keepPreviousData,
    enabled,
  });
}
