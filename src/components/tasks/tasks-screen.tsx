"use client";

import { ApprovalNotice } from "@/components/tasks/approval-notice";
import { PersonFilter } from "@/components/tasks/person-filter";
import { StatusTabs } from "@/components/tasks/status-tabs";
import { TaskFiltersBar } from "@/components/tasks/task-filters-bar";
import { TaskViews, TaskViewSwitch } from "@/components/tasks/task-views";
import { useSession } from "@/contexts/session-context";
import { useTaskFilters } from "@/hooks/tasks/use-task-filters";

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
        <TaskViewSwitch view={view} onChange={setView} />
      </div>
      <TaskFiltersBar values={values} onChange={setFilter} onClear={clear} />
      <StatusTabs
        filters={filters}
        statusId={statusId}
        onChange={(status) => setFilter({ status })}
      />
      <TaskViews
        view={view}
        filters={filters}
        statusId={statusId}
        isFiltered={isFiltered}
      />
    </>
  );
}
