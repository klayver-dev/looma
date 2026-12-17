"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { AvatarStack } from "@/components/common/avatar-stack";
import { ProjectLogo } from "@/components/common/project-logo";
import { DataTable, type DataColumn } from "@/components/data-table/data-table";
import { VersionChip } from "@/components/projects/version-chip";
import { Tag } from "@/components/ui/chip";
import { Progress } from "@/components/ui/progress";
import { useProjectStats } from "@/hooks/projects/use-projects-queries";
import { useTableState } from "@/hooks/use-table-state";
import { ROUTES } from "@/lib/routes";
import type { ProjectStats } from "@/types/api";
import type { TableField } from "@/types/table";
import { DELIVERY_HELP } from "@/utils/help-texts";

const FIELDS: readonly TableField[] = [
  { id: "name", label: "Projeto", type: "text" },
  { id: "version", label: "Versão", type: "number" },
  {
    id: "released",
    label: "Situação",
    type: "option",
    options: [
      { value: "false", label: "Em andamento" },
      { value: "true", label: "Lançada" },
    ],
  },
  { id: "people", label: "Pessoas", type: "number" },
  { id: "pendingTasks", label: "Pendentes", type: "number" },
  { id: "deliveredPercent", label: "Entrega (%)", type: "number" },
];

const COLUMNS: readonly DataColumn<ProjectStats>[] = [
  {
    id: "name",
    label: "Projeto",
    render: ({ project }) => (
      <span className="flex items-center gap-[11px]">
        <ProjectLogo project={project} />
        <span className="min-w-0">
          <Link
            href={ROUTES.project(project.id)}
            className="rounded-sm font-medium wrap-anywhere outline-none hover:underline focus-visible:outline-2 focus-visible:outline-brand-light"
          >
            {project.name}
          </Link>
          <span className="block text-xs text-ink-soft">
            {project.personal ? <Tag>Pessoal</Tag> : project.client?.name}
          </span>
        </span>
      </span>
    ),
  },
  {
    id: "version",
    label: "Versão",
    align: "right",
    render: ({ version }) => `v${version}`,
  },
  {
    id: "released",
    label: "Situação",
    render: ({ versionReleased }) => <VersionChip released={versionReleased} />,
  },
  {
    id: "people",
    label: "Pessoas",
    render: ({ people }) => <AvatarStack people={people} />,
  },
  {
    id: "pendingTasks",
    label: "Pendentes",
    align: "right",
    render: ({ pendingTasks }) => pendingTasks,
  },
  {
    id: "deliveredPercent",
    label: "Entrega (%)",
    help: DELIVERY_HELP,
    render: ({ project, deliveredPercent }) => (
      <span className="flex min-w-[130px] items-center gap-2.5">
        <Progress
          value={deliveredPercent}
          label={`Entregue em ${project.name}`}
        />
        <span className="w-9 text-right tabular-nums">{deliveredPercent}%</span>
      </span>
    ),
  },
];

interface ProjectTableProps {
  search: string | undefined;
  clientId: string | undefined;
}

export function ProjectTable({ search, clientId }: ProjectTableProps) {
  const router = useRouter();
  const table = useTableState(FIELDS);
  const { data, error, isPlaceholderData, refetch } = useProjectStats({
    search,
    clientId,
    ...table.query,
  });

  return (
    <DataTable
      label="Projetos"
      columns={COLUMNS}
      fields={FIELDS}
      table={table}
      data={data}
      error={error}
      isUpdating={isPlaceholderData}
      onRetry={() => void refetch()}
      rowKey={({ project }) => project.id}
      onRowClick={({ project }) => router.push(ROUTES.project(project.id))}
      isFiltered={Boolean(search ?? clientId)}
      emptyText="Nenhum projeto ainda."
    />
  );
}
