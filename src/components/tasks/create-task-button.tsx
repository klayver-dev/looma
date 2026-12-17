"use client";

import { PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Botão Criar tarefa do topo. */
export function CreateTaskButton() {
  return (
    <Button>
      <PlusIcon />
      Criar tarefa
    </Button>
  );
}
