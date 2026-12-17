"use client";

import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { timeKeys } from "@/hooks/time/time-query-keys";
import { errorMessage } from "@/services/api/api-error";
import { timeService } from "@/services/time/time-service";
import type { TimeFilters, TimeTasksQuery } from "@/types/time-filters";
import { downloadFile } from "@/utils/download-file";

/** Médias, extremos e tarefas contando agora (TEL-57). */
export function useTimeSummary(filters: TimeFilters) {
  return useQuery({
    queryKey: timeKeys.summary(filters),
    queryFn: () => timeService.summary(filters),
    placeholderData: keepPreviousData,
  });
}

export function useTimeTasks(query: TimeTasksQuery) {
  return useQuery({
    queryKey: timeKeys.tasks(query),
    queryFn: () => timeService.tasks(query),
    placeholderData: keepPreviousData,
  });
}

export function useExportTime() {
  return useMutation({
    mutationFn: timeService.exportSheet,
    onSuccess: (file) => {
      downloadFile(file, "looma-tempo.csv");
      toast("Planilha exportada com os filtros atuais.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
}
