"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { settingsKeys } from "@/hooks/settings/settings-query-keys";
import { settingsService } from "@/services/settings/settings-service";

/** A meta e as folgas mudam a sequência de todos, então tudo é buscado de novo. */
export function useSaveStreakSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: settingsService.saveStreak,
    onSuccess: (saved) => {
      queryClient.setQueryData(settingsKeys.streak, saved);
      void queryClient.invalidateQueries();
    },
  });
}

export function useCreateDayOff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: settingsService.createDayOff,
    onSuccess: () => void queryClient.invalidateQueries(),
  });
}

export function useRemoveDayOff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: settingsService.removeDayOff,
    onSuccess: () => void queryClient.invalidateQueries(),
  });
}
