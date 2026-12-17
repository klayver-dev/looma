"use client";

import { useQuery } from "@tanstack/react-query";

import { statusesKeys } from "@/hooks/statuses/statuses-query-keys";
import { statusesService } from "@/services/statuses/statuses-service";

export function useStatuses() {
  return useQuery({
    queryKey: statusesKeys.all,
    queryFn: statusesService.list,
    staleTime: 5 * 60_000,
  });
}
