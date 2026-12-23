"use client";

import {
  BanIcon,
  EllipsisIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { LoadError } from "@/components/common/load-error";
import { TaskForm } from "@/components/tasks/task-form";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmModal, Modal, ModalBody } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import { useCancelTask, useDeleteTask } from "@/hooks/tasks/use-task-mutations";
import { useTask } from "@/hooks/tasks/use-tasks-queries";
import type { TaskListItem } from "@/types/api";

const itemStyles = "min-h-9 cursor-pointer gap-2.5 px-2.5";

interface TaskMenuProps {
  task: Pick<TaskListItem, "number" | "allowedActions">;
  /** Na lista, o menu também abre a tarefa. */
  onOpen?: () => void;
}

/** Editar, cancelar e excluir, conforme o que a pessoa pode (TEL-86). */
export function TaskMenu({ task, onOpen }: TaskMenuProps) {
  const { number, allowedActions } = task;
  const { setOpenTask } = useOpenTask();
  const cancel = useCancelTask(number);
  const remove = useDeleteTask(number);
  const [asking, setAsking] = useState<"edit" | "cancel" | "delete" | null>(
    null,
  );
  const close = () => setAsking(null);

  const canEdit = allowedActions.includes("edit");
  const canCancel = allowedActions.includes("cancel");
  const canDelete = allowedActions.includes("delete");
  if (!onOpen && !canEdit && !canCancel && !canDelete) return null;

  return (
    // Sem isto, o clique no menu e nos modais abriria também a linha da tabela.
    <span className="inline-flex" onClick={(event) => event.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Ações da tarefa #${number}`}
            />
          }
        >
          <EllipsisIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          {onOpen && (
            <DropdownMenuItem className={itemStyles} onClick={onOpen}>
              <EyeIcon />
              Ver tarefa
            </DropdownMenuItem>
          )}
          {canEdit && (
            <DropdownMenuItem
              className={itemStyles}
              onClick={() => setAsking("edit")}
            >
              <PencilIcon />
              Editar
            </DropdownMenuItem>
          )}
          {canCancel && (
            <DropdownMenuItem
              className={itemStyles}
              onClick={() => setAsking("cancel")}
            >
              <BanIcon />
              Cancelar tarefa
            </DropdownMenuItem>
          )}
          {canDelete && (
            <DropdownMenuItem
              variant="destructive"
              className={itemStyles}
              onClick={() => setAsking("delete")}
            >
              <Trash2Icon />
              Excluir
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Modal
        open={asking === "edit"}
        onClose={close}
        size="lg"
        title="Editar tarefa"
      >
        <EditTask number={number} onClose={close} />
      </Modal>
      <ConfirmModal
        open={asking === "cancel"}
        onClose={close}
        title="Cancelar tarefa?"
        confirmLabel="Cancelar tarefa"
        cancelLabel="Voltar"
        onConfirm={async () => {
          await cancel.mutateAsync(undefined);
          toast(`Tarefa #${number} cancelada.`);
        }}
      >
        A tarefa #{number} fica como Cancelado e continua no histórico. Ela não
        vale pontos.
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
          toast(`Tarefa #${number} excluída.`);
        }}
      >
        A tarefa #{number} será excluída. Não dá para desfazer.
        {canCancel && " Para manter o histórico, cancele a tarefa."}
      </ConfirmModal>
    </span>
  );
}

/** A lista não traz a descrição, então busca a tarefa inteira antes. */
function EditTask({
  number,
  onClose,
}: {
  number: number;
  onClose: () => void;
}) {
  const { data: task, error, refetch } = useTask(number);
  if (task) return <TaskForm task={task} onClose={onClose} />;

  return (
    <ModalBody>
      {error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <div role="status" aria-label="Carregando a tarefa">
          <Skeleton className="h-80 w-full" />
        </div>
      )}
    </ModalBody>
  );
}
