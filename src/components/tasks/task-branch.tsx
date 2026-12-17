"use client";

import { Button } from "@/components/ui/button";
import { useCopyBranch } from "@/hooks/tasks/use-copy-branch";
import type { Task } from "@/types/api";

/** Comando que cria a branch da tarefa, com o botão de copiar (TEL-10). */
export function TaskBranch({ task }: { task: Task }) {
  const copy = useCopyBranch();
  if (!task.branch || !task.allowedActions.includes("copy_branch")) return null;

  return (
    <section className="mt-3.5 border-t border-line pt-3.5">
      <h3 className="mb-2 text-[13px] font-semibold">Branch</h3>
      <code className="block rounded-[10px] bg-panel-2 px-[13px] py-[11px] font-mono text-[13px] leading-normal wrap-anywhere">
        {task.branch.command}
      </code>
      <Button
        variant="outline"
        size="sm"
        className="mt-2"
        disabled={copy.isPending}
        onClick={() => copy.mutate(task)}
      >
        Copiar comando
      </Button>
    </section>
  );
}
