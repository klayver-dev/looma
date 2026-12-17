"use client";

import { useInfiniteQuery, useQueries } from "@tanstack/react-query";

import { deliveriesKeys } from "@/hooks/deliveries/deliveries-query-keys";
import { deliveriesService } from "@/services/deliveries/deliveries-service";
import { addMonths, startOfMonth, toDay, type Day } from "@/utils/dates";

/** Entregas do time, carregadas aos poucos (TEL-27 e TEL-28). */
export function useDeliveries(day: Day | null) {
  return useInfiniteQuery({
    queryKey: deliveriesKeys.list(day),
    queryFn: ({ pageParam }) => deliveriesService.list(day, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: ({ nextCursor }) => nextCursor,
  });
}

/** Dias com entrega neste mês e no passado, para pular direto (TEL-70). */
export function useDeliveryDays(): Day[] {
  const thisMonth = startOfMonth(toDay(new Date()));
  return useQueries({
    queries: [thisMonth, addMonths(thisMonth, -1)]
      .map((day) => day.slice(0, 7))
      .map((month) => ({
        queryKey: deliveriesKeys.days(month),
        queryFn: () => deliveriesService.days(month),
      })),
    combine: (results) =>
      results.flatMap(({ data }) => data?.map(({ day }) => day) ?? []),
  });
}
