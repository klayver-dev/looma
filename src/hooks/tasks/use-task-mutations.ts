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

/** Inicia e já deixa o comando da branch copiado (BRA-16). */
export function useStartTask({
  number,
  branch,
}: Pick<Task, "number" | "branch">) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      // Copia antes de chamar a API: alguns navegadores só deixam logo no clique.
      const copied = branch
        ? await navigator.clipboard.writeText(branch.command).then(
            () => true,
            () => false,
          )
        : false;
      const task = await tasksService.start(number);
      // Copiar grava o nome da branch (BRA-08). Se falhar, a tarefa já começou.
      if (copied && !branch?.saved)
        await tasksService.saveBranch(number).catch(() => undefined);
      return { task, copied };
    },
    onSuccess: ({ task }) => {
      queryClient.setQueryData(tasksKeys.detail(number), task);
      void queryClient.invalidateQueries();
    },
  });
}

export const useChangeStatus = (number: number) =>
  useTaskAction((statusId: string) =>
    tasksService.changeStatus(number, statusId),
  );

export const useUpdatePullRequests = (number: number) =>
  useTaskAction((urls: string[]) =>
    tasksService.updatePullRequests(number, urls),
  );

export const useReopenTask = (number: number) =>
  useTaskAction(() => tasksService.reopen(number));

export const useCancelTask = (number: number) =>
  useTaskAction(() => tasksService.cancel(number));

export const useTransferTask = (number: number) =>
  useTaskAction((personId: string) => tasksService.transfer(number, personId));

export const useUpdateTaskTime = (number: number) =>
  useTaskAction((seconds: number) => tasksService.updateTime(number, seconds));

export function useDeleteTask(number: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => tasksService.remove(number),
    onSuccess: () => {
      const deleted = [tasksKeys.detail(number), tasksKeys.history(number)];
      // A tarefa não existe mais, então não adianta buscar de novo.
      void queryClient.invalidateQueries({
        predicate: ({ queryKey }) =>
          !deleted.some((key) =>
            key.every((part, at) => part === queryKey[at]),
          ),
      });
    },
  });
}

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
