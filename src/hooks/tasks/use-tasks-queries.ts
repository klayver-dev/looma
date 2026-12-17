"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { tasksKeys } from "@/hooks/tasks/tasks-query-keys";
import { tasksService } from "@/services/tasks/tasks-service";
import type { TaskFilters, TaskListQuery } from "@/types/task-filters";

/** Uma página de tarefas. Ao trocar o filtro, a anterior fica até a nova chegar. */
export function useTasks(query: TaskListQuery, enabled = true) {
  return useQuery({
    queryKey: tasksKeys.list(query),
    queryFn: () => tasksService.list(query),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** Quantas tarefas há em cada status (TEL-40). */
export function useTaskCounts(filters: TaskFilters) {
  return useQuery({
    queryKey: tasksKeys.counts(filters),
    queryFn: () => tasksService.counts(filters),
    placeholderData: keepPreviousData,
  });
}
