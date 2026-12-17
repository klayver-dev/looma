"use client";

import { Columns3Icon, LayoutGridIcon, ListIcon } from "lucide-react";

import { ApprovalNotice } from "@/components/tasks/approval-notice";
import { StatusTabs } from "@/components/tasks/status-tabs";
import { TaskSearch } from "@/components/tasks/task-search";
import { TaskTable } from "@/components/tasks/task-table";
import { EmptyState } from "@/components/ui/panel";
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
      <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-3">
        <Segmented
          label="Como ver as tarefas"
          value={view}
          options={VIEWS}
          onChange={setView}
          compact
        />
      </div>
      <div className="mt-3.5 mb-5 flex flex-wrap gap-2">
        <TaskSearch
          className="flex-[1_1_200px]"
          value={values.busca}
          onChange={(busca) => setFilter({ busca })}
        />
      </div>
      <StatusTabs
        filters={filters}
        statusId={statusId}
        onChange={(status) => setFilter({ status })}
      />
      {view === "list" ? (
        <TaskTable query={{ ...filters, statusId }} isFiltered={isFiltered} />
      ) : (
        <EmptyState>Esta visão está a caminho.</EmptyState>
      )}
    </>
  );
}
