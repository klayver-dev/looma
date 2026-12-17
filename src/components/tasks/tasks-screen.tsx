"use client";

import { Columns3Icon, LayoutGridIcon, ListIcon } from "lucide-react";

import { ApprovalNotice } from "@/components/tasks/approval-notice";
import { PersonFilter } from "@/components/tasks/person-filter";
import { StatusTabs } from "@/components/tasks/status-tabs";
import { TaskFiltersBar } from "@/components/tasks/task-filters-bar";
import { TaskGroups } from "@/components/tasks/task-groups";
import { TaskKanban } from "@/components/tasks/task-kanban";
import { TaskTable } from "@/components/tasks/task-table";
import { Segmented } from "@/components/ui/segmented";
import { useSession } from "@/contexts/session-context";
import { useTaskFilters } from "@/hooks/tasks/use-task-filters";

const VIEWS = [
  { value: "list", label: "Lista", icon: ListIcon },
  { value: "kanban", label: "Kanban", icon: Columns3Icon },
  { value: "cards", label: "Cartões", icon: LayoutGridIcon },
] as const;

/** Tela Tarefas. Abre com as tarefas de todo mundo (TEL-04). */
export function TasksScreen() {
  const { isAdmin } = useSession();
  const {
    values,
    filters,
    statusId,
    isFiltered,
    setFilter,
    clear,
    view,
    setView,
  } = useTaskFilters();

  return (
    <>
      {isAdmin && (
        <ApprovalNotice
          onShow={(status) => {
            clear();
            setFilter({ pessoa: "", status });
          }}
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <PersonFilter
          filters={filters}
          onChange={(pessoa) => setFilter({ pessoa })}
        />
        <Segmented
          label="Como ver as tarefas"
          value={view}
          options={VIEWS}
          onChange={setView}
          compact
        />
      </div>
      <TaskFiltersBar values={values} onChange={setFilter} onClear={clear} />
      <StatusTabs
        filters={filters}
        statusId={statusId}
        onChange={(status) => setFilter({ status })}
      />
      {view === "list" ? (
        <TaskTable query={{ ...filters, statusId }} isFiltered={isFiltered} />
      ) : view === "cards" ? (
        <TaskGroups filters={filters} statusId={statusId} />
      ) : (
        <TaskKanban filters={filters} statusId={statusId} />
      )}
    </>
  );
}
