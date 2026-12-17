"use client";

import { useQuery } from "@tanstack/react-query";

import { notificationsKeys } from "@/hooks/notifications/notifications-query-keys";
import { notificationsService } from "@/services/notifications/notifications-service";

/** Quantos avisos a pessoa ainda não viu. Confere de novo a cada minuto. */
export function useUnseenCount() {
  return useQuery({
    queryKey: notificationsKeys.unseen,
    queryFn: notificationsService.countUnseen,
    refetchInterval: 60_000,
  });
}
