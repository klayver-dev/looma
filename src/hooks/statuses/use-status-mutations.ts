"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { statusesService } from "@/services/statuses/statuses-service";
import type { StatusInput, StatusUpdateInput } from "@/types/api";

/** O status vem junto de cada tarefa, então tudo é buscado de novo. */
function useStatusAction<T, R>(run: (input: T) => Promise<R>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: () => void queryClient.invalidateQueries(),
  });
}

export const useCreateStatus = () =>
  useStatusAction((input: StatusInput) => statusesService.create(input));

export const useUpdateStatus = (statusId: string) =>
  useStatusAction((input: StatusUpdateInput) =>
    statusesService.update(statusId, input),
  );

export const useRemoveStatus = () => useStatusAction(statusesService.remove);
