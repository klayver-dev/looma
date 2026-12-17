"use client";

import { LoadError } from "@/components/common/load-error";
import { TaskTitle } from "@/components/tasks/task-title";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import { useTaskPages } from "@/hooks/tasks/use-tasks-queries";
import type { DayRange } from "@/types/period";

interface RankingTasksProps {
  personId: string;
  range: DayRange;
}

/** Tarefas que deram os pontos da pessoa no período (TEL-15). */
export function RankingTasks({ personId, range }: RankingTasksProps) {
  const { setOpenTask } = useOpenTask();
  const { data, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useTaskPages({
      assigneeId: personId,
      statusFunction: "done",
      completedFrom: range.from ?? undefined,
      completedTo: range.to,
      // Tarefa pessoal não tem pontos e fica de fora (RNK-04).
      condition: ["points:gt:0"],
      sort: ["-completedAt"],
    });

  if (error && !data)
    return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!data)
    return (
      <div role="status" aria-label="Carregando as tarefas">
        <Skeleton className="my-2 h-4 w-3/4" />
        <Skeleton className="my-2 h-4 w-1/2" />
      </div>
    );

  const tasks = data.pages.flatMap(({ items }) => items);
  if (!tasks.length)
    return (
      <p className="py-[5px] text-ink-soft">
        Nenhuma tarefa concluída no período.
      </p>
    );

  return (
    <>
      <ul>
        {tasks.map((task) => (
          <li key={task.number} className="flex justify-between gap-3 py-[5px]">
            <button
              type="button"
              onClick={() => setOpenTask(task.number)}
              className="min-w-0 cursor-pointer rounded-sm text-left wrap-anywhere outline-none hover:underline focus-visible:outline-2 focus-visible:outline-brand-light"
            >
              <TaskTitle task={task} />
            </button>
            <span className="whitespace-nowrap tabular-nums">
              {task.points} SP
            </span>
          </li>
        ))}
      </ul>
      {hasNextPage && (
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          disabled={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          Mostrar mais
        </Button>
      )}
    </>
  );
}
