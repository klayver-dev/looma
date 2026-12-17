"use client";

import { Columns3Icon, LayoutGridIcon, ListIcon } from "lucide-react";

import { TaskGroups } from "@/components/tasks/task-groups";
import { TaskKanban } from "@/components/tasks/task-kanban";
import { TaskTable } from "@/components/tasks/task-table";
import { Segmented } from "@/components/ui/segmented";
import type { TasksView } from "@/hooks/tasks/use-task-filters";
import type { TaskFilters } from "@/types/task-filters";

const VIEWS = [
  { value: "list", label: "Lista", icon: ListIcon },
  { value: "kanban", label: "Kanban", icon: Columns3Icon },
  { value: "cards", label: "Cartões", icon: LayoutGridIcon },
] as const;

interface TaskViewSwitchProps {
  view: TasksView;
  onChange: (view: TasksView) => void;
}

export function TaskViewSwitch({ view, onChange }: TaskViewSwitchProps) {
  return (
    <Segmented
      label="Como ver as tarefas"
      value={view}
      options={VIEWS}
      onChange={onChange}
      compact
    />
  );
}

interface TaskViewsProps {
  view: TasksView;
  filters: TaskFilters;
  statusId: string | undefined;
  isFiltered: boolean;
}

/** Tarefas em lista, Kanban ou cartões (TEL-06). */
export function TaskViews({
  view,
  filters,
  statusId,
  isFiltered,
}: TaskViewsProps) {
  if (view === "list")
    return (
      <TaskTable query={{ ...filters, statusId }} isFiltered={isFiltered} />
    );
  const View = view === "cards" ? TaskGroups : TaskKanban;
  return <View filters={filters} statusId={statusId} />;
}
