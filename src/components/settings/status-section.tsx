"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { LoadError } from "@/components/common/load-error";
import { StatusForm } from "@/components/settings/status-form";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { ConfirmModal, Modal, ModalBody } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCreateStatus,
  useRemoveStatus,
  useUpdateStatus,
} from "@/hooks/statuses/use-status-mutations";
import { useStatuses } from "@/hooks/statuses/use-statuses-queries";
import type { Status } from "@/types/api";
import { baseStatus, statusText } from "@/utils/status-labels";

/** Nomes e cores dos status, que o admin muda sem mexer no código (FLX-13). */
export function StatusSection() {
  const { data: statuses, error, refetch } = useStatuses();

  if (!statuses)
    return error ? (
      <div className="pt-5">
        <LoadError error={error} onRetry={() => void refetch()} />
      </div>
    ) : (
      <Skeleton className="mt-5 h-[340px]" />
    );

  return (
    <ul>
      {statuses.map((status) => (
        <StatusItem key={status.id} status={status} statuses={statuses} />
      ))}
    </ul>
  );
}

/** Fica no topo da tela, ao lado do título. */
export function CreateStatusButton() {
  const { data: statuses } = useStatuses();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <Button disabled={!statuses} onClick={() => setCreating(true)}>
        <PlusIcon />
        Criar status
      </Button>
      {creating && statuses && (
        <CreateStatusModal
          statuses={statuses}
          onClose={() => setCreating(false)}
        />
      )}
    </>
  );
}

interface StatusItemProps {
  status: Status;
  statuses: readonly Status[];
}

function StatusItem({ status, statuses }: StatusItemProps) {
  const [open, setOpen] = useState<"edit" | "remove" | null>(null);
  const update = useUpdateStatus(status.id);
  const remove = useRemoveStatus();
  const close = () => setOpen(null);

  return (
    <li className="grid items-center gap-x-4 gap-y-1.5 border-b border-line py-3 @max-[600px]:grid-cols-[minmax(0,1fr)_auto] @min-[600px]:grid-cols-[190px_minmax(0,1fr)_auto]">
      <Chip color={status.color} dot className="max-w-full">
        <span className="truncate">{status.name}</span>
      </Chip>
      <p className="text-[13px] text-ink-soft @max-[600px]:col-span-2 @max-[600px]:row-start-2">
        {statusText(status, statuses)}
      </p>
      <Button
        variant="outline"
        size="sm"
        aria-label={`Editar ${status.name}`}
        onClick={() => setOpen("edit")}
      >
        Editar
      </Button>
      {open === "edit" && (
        <Modal open onClose={close} title="Editar status">
          <ModalBody>
            <StatusForm
              status={status}
              statuses={statuses}
              onCancel={close}
              onSave={({ name, color }) =>
                update.mutateAsync({ name, color }).then(() => {
                  close();
                  toast("Status salvo.");
                })
              }
              extraAction={
                !status.fixed && (
                  <Button
                    variant="destructive-outline"
                    onClick={() => setOpen("remove")}
                  >
                    Apagar
                  </Button>
                )
              }
            />
          </ModalBody>
        </Modal>
      )}
      <ConfirmModal
        open={open === "remove"}
        onClose={close}
        title={`Apagar ${status.name}?`}
        cancelLabel="Voltar"
        confirmLabel="Apagar status"
        destructive
        onConfirm={() =>
          remove
            .mutateAsync(status.id)
            .then(() => toast(`Status ${status.name} apagado.`))
        }
      >
        As tarefas neste status voltam para {baseStatus(statuses, status)?.name}
        , que é como ele contava.
      </ConfirmModal>
    </li>
  );
}

interface CreateStatusModalProps {
  statuses: readonly Status[];
  onClose: () => void;
}

function CreateStatusModal({ statuses, onClose }: CreateStatusModalProps) {
  const create = useCreateStatus();
  return (
    <Modal open onClose={onClose} title="Criar status">
      <ModalBody>
        <StatusForm
          statuses={statuses}
          onCancel={onClose}
          onSave={(input) =>
            create.mutateAsync(input).then(() => {
              onClose();
              toast("Status criado.");
            })
          }
        />
      </ModalBody>
    </Modal>
  );
}
