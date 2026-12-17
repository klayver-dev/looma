"use client";

import { PersonAvatar } from "@/components/common/person-avatar";
import { DataTable, type DataColumn } from "@/components/data-table/data-table";
import { TypeChip } from "@/components/tasks/task-chips";
import { TaskTitle } from "@/components/tasks/task-title";
import { SearchInput } from "@/components/ui/search-input";
import { useSession } from "@/contexts/session-context";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import { useTimeFields } from "@/hooks/time/use-time-fields";
import { useExportTime, useTimeTasks } from "@/hooks/time/use-time-queries";
import { useDebouncedText } from "@/hooks/use-debounced-text";
import { FIRST_PAGE, useTableState } from "@/hooks/use-table-state";
import { useUrlState } from "@/hooks/use-url-state";
import type { TimeRow } from "@/types/api";
import type { TimeFilters } from "@/types/time-filters";
import { formatDate } from "@/utils/dates";
import { formatDuration } from "@/utils/duration";
import { TIME_PER_POINT_HELP, VERSUS_AVERAGE_HELP } from "@/utils/help-texts";
import { POINTS_HELP } from "@/utils/task-labels";

/** Todas as tarefas concluídas do período, com o tempo de cada uma (TEL-19). */
export function TimeTable({ filters }: { filters: TimeFilters }) {
  const { isAdmin } = useSession();
  const { setOpenTask } = useOpenTask();
  const [params, update] = useUrlState();
  const search = params.get("busca") ?? "";
  const [text, setText] = useDebouncedText(search, (busca) =>
    update({ busca: busca.trim(), ...FIRST_PAGE }),
  );
  const fields = useTimeFields();
  const table = useTableState(fields);
  const query = { ...filters, search: search || undefined, ...table.query };
  const { data, error, isPlaceholderData, refetch } = useTimeTasks(query);
  const exportTime = useExportTime();

  const columns: DataColumn<TimeRow>[] = [
    {
      id: "name",
      label: "Tarefa",
      render: ({ task }) => (
        <span>
          <button
            type="button"
            className="cursor-pointer rounded-sm text-left leading-[1.35] font-medium wrap-anywhere outline-none hover:underline focus-visible:outline-2 focus-visible:outline-brand-light"
          >
            <TaskTitle task={task} />
          </button>
          <span className="block text-xs text-ink-soft tabular-nums">
            #{task.number}
          </span>
        </span>
      ),
    },
    {
      id: "assignee",
      label: "Pessoa",
      render: ({ assignee }) => (
        <span className="flex items-center gap-[7px]">
          <PersonAvatar person={assignee} size="sm" />
          {assignee.name}
        </span>
      ),
    },
    { id: "project", label: "Projeto", render: ({ project }) => project.name },
    {
      id: "type",
      label: "Tipo",
      render: ({ type }) => <TypeChip type={type} />,
    },
    {
      id: "points",
      label: "SP",
      help: POINTS_HELP,
      align: "right",
      render: ({ points }) => points,
    },
    {
      id: "completedAt",
      label: "Finalizada",
      render: ({ completedAt }) => formatDate(completedAt),
    },
    {
      id: "seconds",
      label: "Tempo",
      align: "right",
      render: ({ seconds }) => formatDuration(seconds),
    },
    {
      id: "secondsPerPoint",
      label: "Por ponto",
      help: TIME_PER_POINT_HELP,
      align: "right",
      render: ({ secondsPerPoint }) => formatDuration(secondsPerPoint),
    },
    {
      id: "versusAveragePercent",
      label: "Contra a média",
      help: VERSUS_AVERAGE_HELP,
      align: "right",
      render: ({ versusAveragePercent: percent }) =>
        percent === null ? "-" : `${percent > 0 ? "+" : ""}${percent}%`,
    },
  ];

  return (
    <DataTable
      label="Tarefas do período"
      // O dev só vê as próprias tarefas, então a coluna Pessoa sobra.
      columns={isAdmin ? columns : columns.filter(({ id }) => id !== "assignee")}
      fields={fields}
      table={table}
      data={data}
      error={error}
      isUpdating={isPlaceholderData}
      onRetry={() => void refetch()}
      rowKey={({ task }) => task.number}
      onRowClick={({ task }) => setOpenTask(task.number)}
      onExport={() => exportTime.mutate(query)}
      isExporting={exportTime.isPending}
      search={
        <SearchInput
          aria-label="Buscar tarefa"
          placeholder="Buscar tarefa"
          className="max-w-[340px]"
          value={text}
          onChange={({ target }) => setText(target.value)}
        />
      }
      isFiltered={search !== ""}
      emptyText="Nenhuma tarefa concluída no período."
    />
  );
}
