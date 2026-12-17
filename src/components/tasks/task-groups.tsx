"use client";

import { ChevronRightIcon } from "lucide-react";
import { useState } from "react";

import { LoadError } from "@/components/common/load-error";
import { StatusChip } from "@/components/tasks/task-chips";
import { TaskCard } from "@/components/tasks/task-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import { useTaskCounts, useTaskPages } from "@/hooks/tasks/use-tasks-queries";
import { useNow } from "@/hooks/use-now";
import type { StatusCount } from "@/types/api";
import type { TaskFilters } from "@/types/task-filters";
import { inListOrder } from "@/utils/status-order";

const GRID =
  "mt-1.5 grid grid-cols-[repeat(auto-fill,minmax(min(250px,100%),1fr))] gap-3";

interface TaskGroupsProps {
  filters: TaskFilters;
  statusId: string | undefined;
}

/** Tarefas em cartões, agrupadas por status (TEL-06). */
export function TaskGroups({ filters, statusId }: TaskGroupsProps) {
  const { data: counts, error, refetch } = useTaskCounts(filters);
  if (error && !counts)
    return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!counts) return <CardsSkeleton />;

  const groups = inListOrder(counts, ({ status }) => status).filter(
    ({ status, count }) => count > 0 && (!statusId || status.id === statusId),
  );
  if (!groups.length)
    return <EmptyState>Nenhuma tarefa com esses filtros.</EmptyState>;

  return groups.map((group) => {
    const closed =
      (group.status.function === "done" ||
        group.status.function === "canceled") &&
      !statusId &&
      !filters.search;
    return (
      <TaskGroup
        // Buscar ou filtrar por status abre o grupo que estava recolhido.
        key={`${group.status.id} ${closed}`}
        group={group}
        filters={filters}
        startsOpen={!closed}
      />
    );
  });
}

interface TaskGroupProps {
  group: StatusCount;
  filters: TaskFilters;
  startsOpen: boolean;
}

function TaskGroup({
  group: { status, count },
  filters,
  startsOpen,
}: TaskGroupProps) {
  const [open, setOpen] = useState(startsOpen);
  const now = useNow();
  const { setOpenTask } = useOpenTask();
  const {
    data,
    error,
    refetch,
    isPlaceholderData,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useTaskPages({ ...filters, statusId: status.id }, open);

  return (
    <details
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="group mb-5"
    >
      <summary className="flex w-max cursor-pointer list-none items-center gap-[9px] rounded-lg py-1.5 pr-2 outline-none focus-visible:outline-2 focus-visible:outline-brand-light [&::-webkit-details-marker]:hidden">
        <ChevronRightIcon
          aria-hidden
          className="size-4 text-ink-soft transition-transform group-open:rotate-90 motion-reduce:transition-none"
        />
        <StatusChip status={status} />
        <span className="text-ink-soft tabular-nums">{count}</span>
      </summary>
      {error && !data ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <CardsSkeleton />
      ) : (
        <div
          aria-busy={isPlaceholderData}
          className={isPlaceholderData ? "opacity-50" : undefined}
        >
          <div className={GRID}>
            {data.pages.flatMap(({ items }) =>
              items.map((task) => (
                <TaskCard
                  key={task.number}
                  task={task}
                  now={now}
                  showStatus
                  onOpen={() => setOpenTask(task.number)}
                />
              )),
            )}
          </div>
          {hasNextPage && (
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              disabled={isFetchingNextPage}
              onClick={() => void fetchNextPage()}
            >
              Mostrar mais
            </Button>
          )}
        </div>
      )}
    </details>
  );
}

function CardsSkeleton() {
  return (
    <div role="status" aria-label="Carregando tarefas" className={GRID}>
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-[142px] rounded-[11px]" />
      ))}
    </div>
  );
}
