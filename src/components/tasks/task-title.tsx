import type { TaskRef } from "@/types/api";

/** Nome da tarefa com o prefixo da camada, mais apagado. */
export function TaskTitle({ task }: { task: Pick<TaskRef, "name" | "layer"> }) {
  return (
    <>
      {task.layer && <span className="text-ink-soft">[{task.layer}] </span>}
      {task.name}
    </>
  );
}
