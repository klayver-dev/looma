"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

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

/** Avisos da pessoa, do mais novo para o mais antigo. Só busca ao abrir o sino. */
export function useNotifications(enabled: boolean) {
  return useInfiniteQuery({
    queryKey: notificationsKeys.list,
    queryFn: ({ pageParam }) => notificationsService.list(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: ({ nextCursor }) => nextCursor,
    enabled,
  });
}

/** Zera o contador. A lista aberta continua mostrando quais eram novos. */
export function useMarkSeen() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationsService.markSeen,
    onSuccess: (count) =>
      queryClient.setQueryData(notificationsKeys.unseen, count),
  });
}
