"use client";

import { useQuery } from "@tanstack/react-query";

import { tasksKeys } from "@/hooks/tasks/tasks-query-keys";
import { tasksService } from "@/services/tasks/tasks-service";
import type { TaskFilters } from "@/types/task-filters";

/** Quantas tarefas há em cada status (TEL-40). */
export function useTaskCounts(filters: TaskFilters) {
  return useQuery({
    queryKey: tasksKeys.counts(filters),
    queryFn: () => tasksService.counts(filters),
  });
}
