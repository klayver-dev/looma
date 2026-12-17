import type { ComponentProps } from "react";

import { PersonAvatar } from "@/components/common/person-avatar";
import { ProjectLogo } from "@/components/common/project-logo";
import {
  PriorityChip,
  StatusChip,
  TypeChip,
} from "@/components/tasks/task-chips";
import { TaskTitle } from "@/components/tasks/task-title";
import { Tag } from "@/components/ui/chip";
import { cn } from "@/lib/utils";
import type { TaskListItem } from "@/types/api";
import { elapsedSeconds, formatDuration } from "@/utils/duration";

interface TaskCardProps extends Omit<ComponentProps<"div">, "children"> {
  task: TaskListItem;
  /** Hora atual, para o tempo que está contando. */
  now: number;
  /** Some no Kanban, onde a coluna já é o status. */
  showStatus?: boolean;
  onOpen?: () => void;
}

/** Cartão de tarefa, usado em Cartões e no Kanban. */
export function TaskCard({
  task,
  now,
  showStatus = false,
  onOpen,
  onKeyDown,
  className,
  ...props
}: TaskCardProps) {
  const seconds = elapsedSeconds(task, now);
  const details = [
    task.points && `${task.points} SP`,
    seconds !== null && formatDuration(seconds),
  ].filter(Boolean);

  return (
    // Não é um <button> porque o Kanban arrasta este mesmo elemento.
    <div
      role="button"
      tabIndex={0}
      {...props}
      onClick={onOpen}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen?.();
        }
      }}
      className={cn(
        "flex cursor-pointer flex-col gap-2.5 rounded-[11px] border border-line bg-panel p-3 outline-none hover:border-ink-soft focus-visible:outline-2 focus-visible:outline-brand-light",
        className,
      )}
    >
      <span className="flex items-center justify-between gap-2 text-ink-soft">
        <span className="flex min-w-0 items-center gap-[7px]">
          <ProjectLogo project={task.project} size="sm" />
          <span className="truncate">{task.project.name}</span>
        </span>
        <span className="shrink-0 tabular-nums">#{task.number}</span>
      </span>
      <span className="leading-[1.4] font-medium wrap-anywhere">
        <TaskTitle task={task} />
      </span>
      <span className="flex flex-wrap items-center gap-2">
        {showStatus && <StatusChip status={task.status} />}
        <PriorityChip priority={task.priority} />
        <TypeChip type={task.type} />
        {task.project.personal && <Tag>Pessoal</Tag>}
      </span>
      <span className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-[7px]">
          <PersonAvatar person={task.assignee} size="sm" />
          <span className="truncate">{task.assignee.name}</span>
        </span>
        <span className="shrink-0 text-ink-soft tabular-nums">
          {details.join(" · ")}
        </span>
      </span>
    </div>
  );
}
