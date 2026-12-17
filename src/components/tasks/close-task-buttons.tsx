"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmModal } from "@/components/ui/modal";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import {
  useCancelTask,
  useDeleteTask,
} from "@/hooks/tasks/use-task-mutations";
import type { Task } from "@/types/api";

/** Cancelar e excluir, só para o admin e com confirmação (FLX-10 e TAR-12). */
export function CloseTaskButtons({ task }: { task: Task }) {
  const { setOpenTask } = useOpenTask();
  const cancel = useCancelTask(task.number);
  const remove = useDeleteTask(task.number);
  const [asking, setAsking] = useState<"cancel" | "delete" | null>(null);
  const close = () => setAsking(null);

  return (
    <>
      {task.allowedActions.includes("cancel") && (
        <Button variant="outline" size="sm" onClick={() => setAsking("cancel")}>
          Cancelar tarefa
        </Button>
      )}
      {task.allowedActions.includes("delete") && (
        <Button
          variant="destructive-outline"
          size="sm"
          onClick={() => setAsking("delete")}
        >
          Excluir
        </Button>
      )}
      <ConfirmModal
        open={asking === "cancel"}
        onClose={close}
        title="Cancelar tarefa?"
        confirmLabel="Cancelar tarefa"
        cancelLabel="Voltar"
        onConfirm={async () => {
          await cancel.mutateAsync(undefined);
          toast(`Tarefa #${task.number} cancelada.`);
        }}
      >
        A tarefa #{task.number} fica como Cancelada e continua no histórico. Ela
        não vale pontos.
      </ConfirmModal>
      <ConfirmModal
        open={asking === "delete"}
        onClose={close}
        title="Excluir tarefa?"
        confirmLabel="Excluir tarefa"
        cancelLabel="Voltar"
        destructive
        onConfirm={async () => {
          await remove.mutateAsync();
          setOpenTask(null);
          toast(`Tarefa #${task.number} excluída.`);
        }}
      >
        A tarefa #{task.number} será excluída. Não dá para desfazer.
        {task.allowedActions.includes("cancel") &&
          " Para manter o histórico, cancele a tarefa."}
      </ConfirmModal>
    </>
  );
}
