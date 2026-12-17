"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { tasksKeys } from "@/hooks/tasks/tasks-query-keys";
import { tasksService } from "@/services/tasks/tasks-service";
import type { Task, TaskInput, TaskUpdateInput } from "@/types/api";

/**
 * Uma ação que devolve a tarefa. Guarda a resposta e atualiza o resto: mudar uma
 * tarefa mexe também em avisos, ranking, tempo e projetos.
 */
function useTaskAction<T>(run: (input: T) => Promise<Task>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: (task) => {
      queryClient.setQueryData(tasksKeys.detail(task.number), task);
      void queryClient.invalidateQueries();
    },
  });
}

export const useCreateTask = () =>
  useTaskAction((input: TaskInput) => tasksService.create(input));

export const useUpdateTask = (number: number) =>
  useTaskAction((input: TaskUpdateInput) => tasksService.update(number, input));

export const useApproveTask = (number: number) =>
  useTaskAction(() => tasksService.approve(number));

export const useRejectTask = (number: number) =>
  useTaskAction((reason: string) => tasksService.reject(number, reason));

export const useResubmitTask = (number: number) =>
  useTaskAction(() => tasksService.resubmit(number));

export const useStartTask = (number: number) =>
  useTaskAction(() => tasksService.start(number));

export const useChangeStatus = (number: number) =>
  useTaskAction((statusId: string) =>
    tasksService.changeStatus(number, statusId),
  );

export const useUpdatePullRequests = (number: number) =>
  useTaskAction((urls: string[]) =>
    tasksService.updatePullRequests(number, urls),
  );

export function useFinishTask(number: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (urls: string[]) => tasksService.finish(number, urls),
    onSuccess: ({ task }) => {
      queryClient.setQueryData(tasksKeys.detail(number), task);
      void queryClient.invalidateQueries();
    },
  });
}
