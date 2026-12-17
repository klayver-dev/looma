"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { PersonAvatar } from "@/components/common/person-avatar";
import { DataTable, type DataColumn } from "@/components/data-table/data-table";
import { SearchInput } from "@/components/ui/search-input";
import {
  useExportMemberStats,
  useMemberStats,
} from "@/hooks/team/use-team-queries";
import { useDebouncedText } from "@/hooks/use-debounced-text";
import { FIRST_PAGE, useTableState } from "@/hooks/use-table-state";
import { useUrlState } from "@/hooks/use-url-state";
import { ROUTES } from "@/lib/routes";
import type { MemberStats } from "@/types/api";
import type { TableField } from "@/types/table";
import { formatDaysAgo, toDay } from "@/utils/dates";
import { formatDuration } from "@/utils/duration";
import { AVERAGE_TIME_HELP, TIME_PER_POINT_HELP } from "@/utils/help-texts";
import { LEVEL_LABELS, LEVEL_OPTIONS } from "@/utils/level-labels";

const HOUR = 3600;

const FIELDS: readonly TableField[] = [
  { id: "name", label: "Pessoa", type: "text" },
  { id: "level", label: "Nível", type: "option", options: LEVEL_OPTIONS },
  { id: "completedTasks", label: "Feitas", type: "number" },
  { id: "points", label: "Pontos", type: "number" },
  {
    id: "averageSeconds",
    label: "Tempo médio",
    type: "number",
    placeholder: "Em horas",
    scale: HOUR,
  },
  {
    id: "secondsPerPoint",
    label: "Tempo por ponto",
    type: "number",
    placeholder: "Em horas",
    scale: HOUR,
  },
  { id: "pendingTasks", label: "Pendentes", type: "number" },
  { id: "lastDeliveryAt", label: "Última entrega", type: "date" },
];

const duration = (seconds: number | null) =>
  seconds === null ? "-" : formatDuration(seconds);

const COLUMNS: readonly DataColumn<MemberStats>[] = [
  {
    id: "name",
    label: "Pessoa",
    render: ({ person, email }) => (
      <span className="flex items-center gap-[11px]">
        <PersonAvatar person={person} />
        <span className="min-w-0">
          <Link
            href={ROUTES.member(person.id)}
            className="rounded-sm font-medium wrap-anywhere outline-none hover:underline focus-visible:outline-2 focus-visible:outline-brand-light"
          >
            {person.name}
          </Link>
          <span className="block text-xs wrap-anywhere text-ink-soft">
            {email}
          </span>
        </span>
      </span>
    ),
  },
  { id: "level", label: "Nível", render: ({ level }) => LEVEL_LABELS[level] },
  {
    id: "completedTasks",
    label: "Feitas",
    align: "right",
    render: ({ completedTasks }) => completedTasks,
  },
  {
    id: "points",
    label: "Pontos",
    align: "right",
    render: ({ points }) => points,
  },
  {
    id: "averageSeconds",
    label: "Tempo médio",
    help: AVERAGE_TIME_HELP,
    align: "right",
    render: ({ averageSeconds }) => duration(averageSeconds),
  },
  {
    id: "secondsPerPoint",
    label: "Tempo por ponto",
    help: TIME_PER_POINT_HELP,
    align: "right",
    render: ({ secondsPerPoint }) => duration(secondsPerPoint),
  },
  {
    id: "pendingTasks",
    label: "Pendentes",
    align: "right",
    render: ({ pendingTasks }) => pendingTasks,
  },
  {
    id: "lastDeliveryAt",
    label: "Última entrega",
    render: ({ lastDeliveryAt }) =>
      formatDaysAgo(lastDeliveryAt, toDay(new Date())),
  },
];

/** Pessoas em tabela, com Exportar (TEL-41 e VIS-14). */
export function MemberTable() {
  const router = useRouter();
  const [params, update] = useUrlState();
  const search = params.get("busca") ?? "";
  const [text, setText] = useDebouncedText(search, (busca) =>
    update({ busca: busca.trim(), ...FIRST_PAGE }),
  );
  const table = useTableState(FIELDS);
  const query = { search: search || undefined, ...table.query };
  const { data, error, isPlaceholderData, refetch } = useMemberStats(query);
  const exportStats = useExportMemberStats();

  return (
    <div className="mb-7">
      <DataTable
        label="Time"
        columns={COLUMNS}
        fields={FIELDS}
        table={table}
        data={data}
        error={error}
        isUpdating={isPlaceholderData}
        onRetry={() => void refetch()}
        rowKey={({ person }) => person.id}
        onRowClick={({ person }) => router.push(ROUTES.member(person.id))}
        onExport={() => exportStats.mutate(query)}
        isExporting={exportStats.isPending}
        search={
          <SearchInput
            aria-label="Buscar pessoa"
            placeholder="Buscar pessoa"
            className="max-w-[340px]"
            value={text}
            onChange={({ target }) => setText(target.value)}
          />
        }
        isFiltered={search !== ""}
      />
      <p className="mt-2.5 text-ink-soft">
        Conta todas as tarefas desde a primeira.
      </p>
    </div>
  );
}
