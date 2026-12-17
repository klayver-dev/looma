"use client";

import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import { tasksKeys } from "@/hooks/tasks/tasks-query-keys";
import { tasksService } from "@/services/tasks/tasks-service";
import type { Task, TaskInput, TaskUpdateInput } from "@/types/api";

/**
 * Guarda a tarefa que a API devolveu e atualiza o resto. Mudar uma tarefa mexe
 * também em avisos, ranking, tempo e projetos, por isso vale para tudo.
 */
export function refreshAfterTask(queryClient: QueryClient, task?: Task) {
  if (task) queryClient.setQueryData(tasksKeys.detail(task.number), task);
  void queryClient.invalidateQueries();
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TaskInput) => tasksService.create(input),
    onSuccess: (task) => refreshAfterTask(queryClient, task),
  });
}

export function useUpdateTask(number: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TaskUpdateInput) => tasksService.update(number, input),
    onSuccess: (task) => refreshAfterTask(queryClient, task),
  });
}
