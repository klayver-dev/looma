"use client";

import type { ReactNode } from "react";

import { PersonAvatar } from "@/components/common/person-avatar";
import { ProjectLogo } from "@/components/common/project-logo";
import { DataTable, type DataColumn } from "@/components/data-table/data-table";
import {
  PriorityChip,
  StatusChip,
  TypeChip,
} from "@/components/tasks/task-chips";
import { TaskMenu } from "@/components/tasks/task-menu";
import { TaskTitle } from "@/components/tasks/task-title";
import { Tag } from "@/components/ui/chip";
import { useSession } from "@/contexts/session-context";
import { useExportTasks } from "@/hooks/tasks/use-export-tasks";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import { useTaskFields } from "@/hooks/tasks/use-task-fields";
import { useTasks } from "@/hooks/tasks/use-tasks-queries";
import { useNow } from "@/hooks/use-now";
import { useTableState } from "@/hooks/use-table-state";
import type { TaskListItem } from "@/types/api";
import type { TaskListQuery } from "@/types/task-filters";
import { elapsedSeconds, formatDuration } from "@/utils/duration";
import { POINTS_HELP } from "@/utils/task-labels";

interface TaskTableProps {
  /** Filtros de fora da tabela, como as abas e a busca. */
  query: TaskListQuery;
  isFiltered: boolean;
  search?: ReactNode;
  emptyText?: string;
}

/** Tarefas em lista, com a ordem, as condições e as páginas da tabela padrão. */
export function TaskTable({
  query,
  isFiltered,
  search,
  emptyText,
}: TaskTableProps) {
  const { isAdmin } = useSession();
  const { setOpenTask } = useOpenTask();
  const now = useNow();
  const fields = useTaskFields();
  const table = useTableState(fields);
  const exportTasks = useExportTasks();
  const fullQuery = { ...query, ...table.query };
  const { data, error, isPlaceholderData, refetch } = useTasks(fullQuery);

  const columns: DataColumn<TaskListItem>[] = [
    {
      id: "name",
      label: "Tarefa",
      render: (task) => (
        <span className="flex items-center gap-[11px]">
          <ProjectLogo project={task.project} />
          <span className="min-w-0">
            {/* O clique sobe para a linha, que abre a tarefa. */}
            <button
              type="button"
              className="cursor-pointer rounded-sm text-left leading-[1.35] font-medium wrap-anywhere outline-none hover:underline focus-visible:outline-2 focus-visible:outline-brand-light"
            >
              <TaskTitle task={task} />
            </button>{" "}
            {task.project.personal && <Tag>Pessoal</Tag>}
            <span className="block text-xs text-ink-soft tabular-nums">
              #{task.number}
            </span>
          </span>
        </span>
      ),
    },
    {
      id: "status",
      label: "Status",
      render: ({ status }) => <StatusChip status={status} />,
    },
    { id: "project", label: "Projeto", render: ({ project }) => project.name },
    {
      id: "type",
      label: "Tipo",
      render: ({ type }) => <TypeChip type={type} />,
    },
    {
      id: "priority",
      label: "Prioridade",
      render: ({ priority }) => <PriorityChip priority={priority} />,
    },
    {
      id: "points",
      label: "SP",
      help: POINTS_HELP,
      align: "right",
      render: ({ points }) => points ?? "-",
    },
    {
      id: "assignee",
      label: "Responsável",
      render: ({ assignee }) => (
        <span className="flex items-center gap-[7px]">
          <PersonAvatar person={assignee} size="sm" />
          {assignee.name}
        </span>
      ),
    },
    {
      id: "time",
      label: "Tempo",
      align: "right",
      render: (task) => {
        const seconds = elapsedSeconds(task, now);
        return seconds === null ? "-" : formatDuration(seconds);
      },
    },
    {
      id: "actions",
      label: "Ações",
      align: "right",
      render: (task) => (
        <TaskMenu task={task} onOpen={() => setOpenTask(task.number)} />
      ),
    },
  ];

  return (
    <DataTable
      label="Tarefas"
      columns={columns}
      fields={fields}
      table={table}
      data={data}
      error={error}
      isUpdating={isPlaceholderData}
      onRetry={() => void refetch()}
      rowKey={({ number }) => number}
      onRowClick={({ number }) => setOpenTask(number)}
      onExport={isAdmin ? () => exportTasks.mutate(fullQuery) : undefined}
      isExporting={exportTasks.isPending}
      search={search}
      isFiltered={isFiltered}
      emptyText={emptyText ?? "Nenhuma tarefa ainda."}
    />
  );
}
