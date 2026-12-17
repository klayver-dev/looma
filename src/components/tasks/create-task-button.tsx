"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { TaskForm } from "@/components/tasks/task-form";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

/** Botão Criar tarefa do topo. */
export function CreateTaskButton({ projectId }: { projectId?: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <PlusIcon />
        Criar tarefa
      </Button>
      <Modal open={open} onClose={close} size="lg" title="Criar tarefa">
        <TaskForm projectId={projectId} onClose={close} />
      </Modal>
    </>
  );
}
