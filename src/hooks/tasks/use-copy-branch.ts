"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { tasksKeys } from "@/hooks/tasks/tasks-query-keys";
import { ApiError, errorMessage } from "@/services/api/api-error";
import { tasksService } from "@/services/tasks/tasks-service";
import type { Task } from "@/types/api";

/** Copia o comando da branch e grava o nome na primeira vez (BRA-07 e BRA-08). */
export function useCopyBranch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ number, branch }: Task) => {
      if (!branch) return;
      // Copia antes de chamar a API: alguns navegadores só deixam logo no clique.
      await navigator.clipboard.writeText(branch.command);
      if (branch.saved) return;

      const task = await tasksService.saveBranch(number);
      queryClient.setQueryData(tasksKeys.detail(number), task);
      if (task.branch && task.branch.command !== branch.command)
        await navigator.clipboard.writeText(task.branch.command);
    },
    onSuccess: () => toast("Comando copiado."),
    onError: (error) =>
      toast.error(
        error instanceof ApiError
          ? errorMessage(error)
          : "Não deu para copiar. Selecione o texto e copie.",
      ),
  });
}
