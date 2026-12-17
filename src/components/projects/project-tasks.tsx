"use client";

import { StatusTabs } from "@/components/tasks/status-tabs";
import { TaskViews, TaskViewSwitch } from "@/components/tasks/task-views";
import { useTaskFilters } from "@/hooks/tasks/use-task-filters";

interface ProjectTasksProps {
  projectId: string;
  version: number | undefined;
}

/** Tarefas do projeto, na versão e da pessoa escolhidas nos blocos. */
export function ProjectTasks({ projectId, version }: ProjectTasksProps) {
  const { values, statusId, setFilter, view, setView } = useTaskFilters();
  const assigneeId = values.pessoa || undefined;
  const filters = { projectId, version, assigneeId };

  return (
    <section>
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold">Tarefas</h2>
        <TaskViewSwitch view={view} onChange={setView} />
      </div>
      <StatusTabs
        filters={filters}
        statusId={statusId}
        onChange={(status) => setFilter({ status })}
      />
      <TaskViews
        view={view}
        filters={filters}
        statusId={statusId}
        isFiltered={Boolean(statusId || version || assigneeId)}
      />
    </section>
  );
}
