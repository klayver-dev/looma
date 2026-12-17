"use client";

import { PencilIcon } from "lucide-react";
import { useState } from "react";

import { TaskForm } from "@/components/tasks/task-form";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { Task } from "@/types/api";

/** Abre o formulário da tarefa por cima do modal dela. */
export function EditTaskButton({ task }: { task: Task }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  if (!task.allowedActions.includes("edit")) return null;

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <PencilIcon />
        Editar
      </Button>
      <Modal open={open} onClose={close} size="lg" title="Editar tarefa">
        <TaskForm task={task} onClose={close} />
      </Modal>
    </>
  );
}
