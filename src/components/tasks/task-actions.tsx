"use client";

import { useState } from "react";
import { toast } from "sonner";

import {
  ApprovalButtons,
  RejectedTask,
} from "@/components/tasks/approval-actions";
import { FinishTaskModal } from "@/components/tasks/finish-task-modal";
import { Button } from "@/components/ui/button";
import { useReopenTask, useStartTask } from "@/hooks/tasks/use-task-mutations";
import { errorMessage } from "@/services/api/api-error";
import type { Task } from "@/types/api";

/** O próximo passo da tarefa. Só aparece o que a pessoa pode fazer (TEL-11). */
export function TaskActions({ task }: { task: Task }) {
  const can = (action: Task["allowedActions"][number]) =>
    task.allowedActions.includes(action);

  return (
    <div className="mb-4 flex flex-col gap-2.5 empty:hidden">
      {can("approve") && <ApprovalButtons number={task.number} />}
      {task.status.function === "rejected" && <RejectedTask task={task} />}
      {can("start") && <StartButton task={task} />}
      {can("finish") && <FinishButton task={task} />}
      {can("reopen") && <ReopenButton task={task} />}
    </div>
  );
}

function StartButton({ task }: { task: Task }) {
  const start = useStartTask(task);
  return (
    <Button
      size="lg"
      className="w-full"
      disabled={start.isPending}
      onClick={() =>
        start.mutate(undefined, {
          onSuccess: ({ copied }) =>
            toast(
              copied
                ? "Tarefa iniciada e branch copiada."
                : "Tarefa iniciada. O tempo está contando.",
            ),
          onError: (error) => toast.error(errorMessage(error)),
        })
      }
    >
      {task.branch ? "Iniciar e copiar branch" : "Iniciar"}
    </Button>
  );
}

/** Volta para A fazer e tira os pontos (FLX-09 e FLX-21). */
function ReopenButton({ task }: { task: Task }) {
  const reopen = useReopenTask(task.number);
  const losesPoints = task.status.function === "done" && task.points !== null;
  return (
    <Button
      variant="outline"
      size="lg"
      className="w-full"
      disabled={reopen.isPending}
      onClick={() =>
        reopen.mutate(undefined, {
          onSuccess: () =>
            toast(
              losesPoints
                ? "Tarefa reaberta. Os pontos saíram do ranking."
                : "Tarefa reaberta.",
            ),
          onError: (error) => toast.error(errorMessage(error)),
        })
      }
    >
      Reabrir tarefa
    </Button>
  );
}

function FinishButton({ task }: { task: Task }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="success"
        size="lg"
        className="w-full"
        onClick={() => setOpen(true)}
      >
        Finalizar
      </Button>
      <FinishTaskModal task={task} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
