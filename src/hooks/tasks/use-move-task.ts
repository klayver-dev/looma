"use client";

import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { tasksKeys } from "@/hooks/tasks/tasks-query-keys";
import { errorMessage } from "@/services/api/api-error";
import { tasksService } from "@/services/tasks/tasks-service";
import type { Status, StatusCount, TaskListItem } from "@/types/api";
import type { Page } from "@/types/pagination";
import type { TaskListQuery } from "@/types/task-filters";
import type { TaskMove } from "@/utils/task-move";

/** Finalizar fica de fora: abre um modal antes. */
type DirectMove = Exclude<TaskMove, "finish">;

interface MoveInput {
  task: TaskListItem;
  target: Status;
  move: DirectMove;
}

const MOVES: Record<DirectMove, (input: MoveInput) => Promise<unknown>> = {
  approve: ({ task }) => tasksService.approve(task.number),
  start: ({ task }) => tasksService.start(task.number),
  change_status: ({ task, target }) =>
    tasksService.changeStatus(task.number, target.id),
};

type Pages = InfiniteData<Page<TaskListItem>>;

/** Tira a tarefa de todas as colunas e põe no começo da coluna nova. */
function movePages(pages: Pages, { task, target }: MoveInput, isTarget: boolean) {
  return {
    ...pages,
    pages: pages.pages.map((page, index) => ({
      ...page,
      items: [
        // Até a API responder, a tarefa não pode ser arrastada de novo.
        ...(isTarget && index === 0
          ? [{ ...task, status: target, allowedActions: [] }]
          : []),
        ...page.items.filter(({ number }) => number !== task.number),
      ],
    })),
  };
}

/** Move o cartão na hora e desfaz se a API recusar. */
export function useMoveTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: MoveInput) => MOVES[input.move](input),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: tasksKeys.all });
      const before = [
        ...queryClient.getQueriesData({ queryKey: tasksKeys.pages }),
        ...queryClient.getQueriesData({ queryKey: tasksKeys.allCounts }),
      ];

      for (const [key, pages] of queryClient.getQueriesData<Pages>({
        queryKey: tasksKeys.pages,
      })) {
        const { statusId } = key[2] as TaskListQuery;
        if (pages)
          queryClient.setQueryData(
            key,
            movePages(pages, input, statusId === input.target.id),
          );
      }
      queryClient.setQueriesData<StatusCount[]>(
        { queryKey: tasksKeys.allCounts },
        (counts) =>
          counts?.map((item) => {
            if (item.status.id === input.target.id)
              return { ...item, count: item.count + 1 };
            if (item.status.id === input.task.status.id)
              return { ...item, count: item.count - 1 };
            return item;
          }),
      );
      return { before };
    },
    onError: (error, _input, context) => {
      for (const [key, data] of context?.before ?? [])
        queryClient.setQueryData(key, data);
      toast.error(errorMessage(error));
    },
    // Mudar uma tarefa mexe também em avisos, ranking e tempo.
    onSettled: () => queryClient.invalidateQueries(),
  });
}
