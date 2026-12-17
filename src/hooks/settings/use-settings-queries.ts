"use client";

import { useQuery } from "@tanstack/react-query";

import { settingsKeys } from "@/hooks/settings/settings-query-keys";
import { settingsService } from "@/services/settings/settings-service";

/** Meta do foguinho (RNK-10). */
export function useStreakSettings() {
  return useQuery({
    queryKey: settingsKeys.streak,
    queryFn: settingsService.getStreak,
  });
}

/** Feriados do time e férias de cada pessoa (CFG-13). */
export function useDaysOff() {
  return useQuery({
    queryKey: settingsKeys.daysOff,
    queryFn: settingsService.listDaysOff,
  });
}
