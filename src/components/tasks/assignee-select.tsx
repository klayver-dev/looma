"use client";

import { useState } from "react";
import { toast } from "sonner";

import { PersonAvatar } from "@/components/common/person-avatar";
import { ConfirmModal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { useTransferTask } from "@/hooks/tasks/use-task-mutations";
import { useMembers } from "@/hooks/team/use-team-queries";
import { errorMessage } from "@/services/api/api-error";
import type { Task } from "@/types/api";

/** Responsável da tarefa. Quem pode, transfere por aqui (PES-08). */
export function AssigneeSelect({ task }: { task: Task }) {
  const canTransfer = task.allowedActions.includes("transfer");
  const { data: members = [] } = useMembers(true);
  const transfer = useTransferTask(task.number);
  /** Pessoa escolhida em tarefa iniciada, que espera a confirmação. */
  const [chosenId, setChosenId] = useState<string | null>(null);
  const chosen = members.find(({ id }) => id === chosenId);

  if (!canTransfer)
    return (
      <>
        <PersonAvatar person={task.assignee} size="sm" />
        {task.assignee.name}
      </>
    );

  const done = ({ assignee }: Task) =>
    toast(`Tarefa transferida para ${assignee.name}.`);

  return (
    <>
      <Select
        aria-label="Transferir para"
        size="sm"
        value={
          transfer.isPending ? transfer.variables : (chosenId ?? task.assignee.id)
        }
        options={members.map((person) => ({
          value: person.id,
          label: person.name,
          icon: <PersonAvatar person={person} size="sm" />,
        }))}
        onChange={(id) => {
          if (id === task.assignee.id) return;
          if (task.status.function === "in_progress") return setChosenId(id);
          transfer.mutate(id, {
            onSuccess: done,
            onError: (error) => toast.error(errorMessage(error)),
          });
        }}
      />
      <ConfirmModal
        open={chosenId !== null}
        onClose={() => setChosenId(null)}
        title="Transferir tarefa?"
        confirmLabel="Transferir"
        cancelLabel="Voltar"
        onConfirm={async () => {
          if (chosenId) done(await transfer.mutateAsync(chosenId));
        }}
      >
        A tarefa #{task.number} vai para {chosen?.name ?? "outra pessoa"}, volta
        para A fazer e o tempo recomeça do zero.
      </ConfirmModal>
    </>
  );
}
