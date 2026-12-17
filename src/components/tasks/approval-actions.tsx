"use client";

import { useState } from "react";
import { toast } from "sonner";

import { RejectTaskModal } from "@/components/tasks/reject-task-modal";
import { Button } from "@/components/ui/button";
import {
  useApproveTask,
  useResubmitTask,
} from "@/hooks/tasks/use-task-mutations";
import { errorMessage } from "@/services/api/api-error";
import type { Task } from "@/types/api";

const onError = (error: unknown) => toast.error(errorMessage(error));

/** Aprovar ou recusar, só para o admin (TEL-17). */
export function ApprovalButtons({ number }: { number: number }) {
  const [rejecting, setRejecting] = useState(false);
  const approve = useApproveTask(number);

  return (
    <div className="grid grid-cols-2 gap-2.5">
      <Button variant="outline" onClick={() => setRejecting(true)}>
        Recusar
      </Button>
      <Button
        disabled={approve.isPending}
        onClick={() =>
          approve.mutate(undefined, {
            onSuccess: () => toast(`Tarefa #${number} aprovada.`),
            onError,
          })
        }
      >
        Aprovar
      </Button>
      <RejectTaskModal
        number={number}
        open={rejecting}
        onClose={() => setRejecting(false)}
      />
    </div>
  );
}

/** Motivo da recusa e o botão de reenviar (APR-05 e APR-07). */
export function RejectedTask({ task }: { task: Task }) {
  const resubmit = useResubmitTask(task.number);

  return (
    <>
      {task.rejectionReason && (
        <section className="rounded-[11px] border border-tag-red-border bg-tag-red-bg px-3.5 py-2.5">
          <h3 className="text-[13px] font-semibold text-tag-red-text">
            Motivo da recusa
          </h3>
          <p className="mt-0.5 whitespace-pre-wrap wrap-anywhere">
            {task.rejectionReason}
          </p>
        </section>
      )}
      {task.allowedActions.includes("resubmit") && (
        <Button
          size="lg"
          className="w-full"
          disabled={resubmit.isPending}
          onClick={() =>
            resubmit.mutate(undefined, {
              onSuccess: () => toast("Tarefa reenviada para aprovação."),
              onError,
            })
          }
        >
          Reenviar para aprovação
        </Button>
      )}
    </>
  );
}
