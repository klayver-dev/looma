"use client";

import { CopyIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCopyBranch } from "@/hooks/tasks/use-copy-branch";
import type { Task } from "@/types/api";

/** Comando que cria a branch, em uma linha e com o ícone de copiar (TEL-10). */
export function TaskBranch({ task }: { task: Task }) {
  const copy = useCopyBranch();
  if (!task.branch || !task.allowedActions.includes("copy_branch")) return null;

  return (
    <div className="mx-[22px] mb-[18px] flex items-center gap-2 rounded-md bg-panel-2 py-1.5 pr-2 pl-4">
      <code className="min-w-0 flex-1 font-mono text-[13px] leading-normal wrap-anywhere">
        {task.branch.command}
      </code>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Copiar comando da branch"
        title="Copiar"
        disabled={copy.isPending}
        onClick={() => copy.mutate(task)}
      >
        <CopyIcon className="size-[17px]" />
      </Button>
    </div>
  );
}
