"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  rectIntersection,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type KeyboardCoordinateGetter,
} from "@dnd-kit/core";
import { useState } from "react";

import { LoadError } from "@/components/common/load-error";
import { FinishTaskModal } from "@/components/tasks/finish-task-modal";
import { TaskCard } from "@/components/tasks/task-card";
import { Button } from "@/components/ui/button";
import { Dot } from "@/components/ui/chip";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/contexts/session-context";
import { useMoveTask } from "@/hooks/tasks/use-move-task";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import { useTaskCounts, useTaskPages } from "@/hooks/tasks/use-tasks-queries";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/utils";
import type { Status, StatusCount, TaskListItem } from "@/types/api";
import type { TaskFilters } from "@/types/task-filters";
import { moveFor } from "@/utils/task-move";

const ALWAYS_VISIBLE = ["todo", "in_progress", "done"];

/** Pelo teclado não há ponteiro, então vale a coluna em que o cartão está. */
const findColumn: CollisionDetection = (args) =>
  args.pointerCoordinates ? pointerWithin(args) : rectIntersection(args);

/** As setas pulam direto para a próxima coluna que aceita o cartão. */
const nextColumn: KeyboardCoordinateGetter = (
  event,
  { currentCoordinates, context: { droppableContainers, droppableRects } },
) => {
  const direction =
    event.code === "ArrowRight" ? 1 : event.code === "ArrowLeft" ? -1 : 0;
  if (!direction) return undefined;
  event.preventDefault();

  const next = droppableContainers
    .getEnabled()
    .map(({ id }) => droppableRects.get(id))
    .filter((rect) => rect !== undefined)
    .filter(({ left }) => (left - currentCoordinates.x) * direction > 20)
    .sort((a, b) => (a.left - b.left) * direction)[0];
  return next && { x: next.left + 10, y: next.top + 50 };
};

const INSTRUCTIONS = {
  draggable:
    "Para mover a tarefa, aperte espaço, escolha a coluna com as setas e aperte espaço de novo. Esc cancela e Enter abre a tarefa.",
};

interface TaskKanbanProps {
  filters: TaskFilters;
  statusId: string | undefined;
}

/** Tarefas em colunas. Arrastar faz o mesmo que os botões (TEL-39). */
export function TaskKanban({ filters, statusId }: TaskKanbanProps) {
  const { isAdmin } = useSession();
  const now = useNow();
  const { data: counts, error, refetch } = useTaskCounts(filters);
  const moveTask = useMoveTask();
  const [dragged, setDragged] = useState<TaskListItem | null>(null);
  const [finishing, setFinishing] = useState<TaskListItem | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // Segurar o dedo arrasta, e deslizar continua rolando a tela.
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: nextColumn,
      keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space"] },
    }),
  );

  if (error && !counts)
    return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!counts) return <KanbanSkeleton />;

  const statuses = counts.map(({ status }) => status);
  const columns = counts.filter(({ status, count }) =>
    statusId
      ? status.id === statusId
      : count > 0 || !status.fixed || ALWAYS_VISIBLE.includes(status.function),
  );
  const canMove = (task: TaskListItem) =>
    statuses.some((target) => moveFor(task, target, isAdmin));

  const nameOf = (id: string | number | undefined) =>
    statuses.find((status) => status.id === id)?.name;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Tarefa ${active.id} selecionada.`,
    onDragOver: ({ over }) =>
      over ? `Sobre a coluna ${nameOf(over.id)}.` : "Fora das colunas.",
    onDragEnd: ({ active, over }) =>
      over
        ? `Tarefa ${active.id} solta em ${nameOf(over.id)}.`
        : "A tarefa voltou para o lugar.",
    onDragCancel: () => "A tarefa voltou para o lugar.",
  };

  return (
    <DndContext
      id="kanban"
      sensors={sensors}
      collisionDetection={findColumn}
      accessibility={{ announcements, screenReaderInstructions: INSTRUCTIONS }}
      onDragStart={({ active }) =>
        setDragged((active.data.current?.task as TaskListItem) ?? null)
      }
      onDragCancel={() => setDragged(null)}
      onDragEnd={({ over }) => {
        const target = statuses.find(({ id }) => id === over?.id);
        const move = dragged && target && moveFor(dragged, target, isAdmin);
        setDragged(null);
        if (move === "finish") setFinishing(dragged);
        else if (move) moveTask.mutate({ task: dragged, target, move });
      }}
    >
      <div className="grid auto-cols-[minmax(256px,1fr)] grid-flow-col items-start gap-3 overflow-x-auto pb-3 @max-[760px]:auto-cols-[82%]">
        {columns.map((column) => (
          <Column
            key={column.status.id}
            column={column}
            filters={filters}
            now={now}
            canMove={canMove}
            accepts={
              dragged !== null &&
              moveFor(dragged, column.status, isAdmin) !== null
            }
          />
        ))}
      </div>
      <DragOverlay>
        {dragged && (
          <TaskCard task={dragged} now={now} className="cursor-grabbing bg-background shadow-lg" />
        )}
      </DragOverlay>
      {finishing && (
        <FinishTaskModal
          task={finishing}
          open
          onClose={() => setFinishing(null)}
        />
      )}
    </DndContext>
  );
}

interface ColumnProps {
  column: StatusCount;
  filters: TaskFilters;
  now: number;
  canMove: (task: TaskListItem) => boolean;
  /** O cartão que está sendo arrastado pode ser solto aqui. */
  accepts: boolean;
}

function Column({
  column: { status, count },
  filters,
  now,
  canMove,
  accepts,
}: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status.id,
    disabled: !accepts,
  });
  const {
    data,
    error,
    refetch,
    isPlaceholderData,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useTaskPages({ ...filters, statusId: status.id });
  const tasks = data?.pages.flatMap(({ items }) => items);

  return (
    <section
      ref={setNodeRef}
      aria-label={status.name}
      aria-busy={isPlaceholderData}
      className={cn(
        "min-h-[340px] rounded-2xl border border-line bg-panel p-2.5",
        accepts && "border-dashed border-brand",
        isOver && "border-solid bg-panel-2",
      )}
    >
      <ColumnHeader status={status} count={count} />
      <div
        className={cn(
          "flex flex-col gap-2",
          isPlaceholderData && "opacity-50",
        )}
      >
        {error && !data ? (
          <LoadError error={error} onRetry={() => void refetch()} />
        ) : !tasks ? (
          <Skeleton className="h-32 rounded-[11px]" />
        ) : tasks.length === 0 ? (
          <p className="p-1 text-ink-soft">Nada aqui.</p>
        ) : (
          tasks.map((task) => (
            <KanbanCard
              key={task.number}
              task={task}
              now={now}
              canMove={canMove(task)}
            />
          ))
        )}
        {hasNextPage && (
          <Button
            variant="outline"
            size="sm"
            disabled={isFetchingNextPage}
            onClick={() => void fetchNextPage()}
          >
            Mostrar mais
          </Button>
        )}
      </div>
    </section>
  );
}

function ColumnHeader({ status, count }: { status: Status; count: number }) {
  return (
    <header className="-mx-2.5 mb-2.5 flex items-center justify-between gap-2 border-b border-line px-4 pt-1 pb-3">
      <h2 className="flex min-w-0 items-center gap-[9px] font-semibold">
        <Dot color={status.color} />
        <span className="truncate">{status.name}</span>
      </h2>
      <span className="min-w-[26px] shrink-0 rounded-xl bg-panel-2 px-[7px] text-center text-xs leading-6 tabular-nums">
        {count}
      </span>
    </header>
  );
}

interface KanbanCardProps {
  task: TaskListItem;
  now: number;
  canMove: boolean;
}

function KanbanCard({ task, now, canMove }: KanbanCardProps) {
  const { setOpenTask } = useOpenTask();
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: task.number,
    data: { task },
    disabled: !canMove,
  });

  return (
    <TaskCard
      ref={setNodeRef}
      task={task}
      now={now}
      {...(canMove && attributes)}
      {...(canMove && listeners)}
      aria-roledescription={canMove ? "cartão que pode ser movido" : undefined}
      onOpen={() => {
        if (!isDragging) setOpenTask(task.number);
      }}
      className={cn(
        "bg-background",
        canMove && "cursor-grab select-none",
        isDragging && "opacity-40",
      )}
    />
  );
}

function KanbanSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando tarefas"
      className="grid auto-cols-[minmax(256px,1fr)] grid-flow-col gap-3 overflow-hidden"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-[340px] rounded-2xl" />
      ))}
    </div>
  );
}
