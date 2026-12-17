"use client";

import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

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

/** Tarefas de um grupo ou coluna, que carrega mais quando a pessoa pede. */
export function useTaskPages(query: TaskListQuery, enabled = true) {
  return useInfiniteQuery({
    queryKey: tasksKeys.pagesOf(query),
    queryFn: ({ pageParam }) =>
      tasksService.list({ ...query, page: pageParam, pageSize: 25 }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination: { page, totalPages } }) =>
      page < totalPages ? page + 1 : undefined,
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

export function useTask(number: number) {
  return useQuery({
    queryKey: tasksKeys.detail(number),
    queryFn: () => tasksService.get(number),
  });
}

/** O que aconteceu com a tarefa, do mais novo para o mais antigo (TEL-12). */
export function useTaskHistory(number: number) {
  return useInfiniteQuery({
    queryKey: tasksKeys.history(number),
    queryFn: ({ pageParam }) => tasksService.history(number, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: ({ nextCursor }) => nextCursor,
  });
}

/** Número provável da próxima tarefa, para a prévia da branch (BRA-15). */
export function useNextNumber(enabled: boolean) {
  return useQuery({
    queryKey: tasksKeys.nextNumber,
    queryFn: tasksService.nextNumber,
    staleTime: 0,
    enabled,
  });
}
