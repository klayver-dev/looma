"use client";

import { LayoutGridIcon, TableIcon } from "lucide-react";

import { FilterSelect } from "@/components/common/filter-select";
import { LoadError } from "@/components/common/load-error";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectSearch } from "@/components/projects/project-search";
import { ProjectTable } from "@/components/projects/project-table";
import { ProjectsSummary } from "@/components/projects/projects-summary";
import { EmptyState } from "@/components/ui/panel";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { useClients } from "@/hooks/clients/use-clients-queries";
import { useProjectStats } from "@/hooks/projects/use-projects-queries";
import { FIRST_PAGE } from "@/hooks/use-table-state";
import { useUrlState } from "@/hooks/use-url-state";
import { cn } from "@/lib/utils";

const VIEWS = [
  { value: "cartoes", label: "Cartões", icon: LayoutGridIcon },
  { value: "tabela", label: "Tabela", icon: TableIcon },
] as const;

const GRID =
  "grid grid-cols-[repeat(auto-fill,minmax(min(268px,100%),1fr))] gap-3.5";

interface Filters {
  search: string | undefined;
  clientId: string | undefined;
}

/** Andamento de cada projeto. Só o admin vê (TEL-43 e TEL-47). */
export function ProjectsScreen() {
  const [params, update] = useUrlState();
  const clients = useClients();
  const isTable = params.get("ver") === "tabela";
  const search = params.get("busca") ?? "";
  const clientId = params.get("cliente") ?? "";
  const filters: Filters = {
    search: search || undefined,
    clientId: clientId || undefined,
  };

  return (
    <>
      <ProjectsSummary />
      <div className="mb-[18px] flex flex-wrap items-center gap-2">
        <ProjectSearch
          value={search}
          onChange={(busca) => update({ busca: busca.trim(), ...FIRST_PAGE })}
        />
        <FilterSelect
          label="Cliente"
          value={clientId}
          options={(clients.data?.items ?? []).map(({ id, name }) => ({
            value: id,
            label: name,
          }))}
          onChange={(cliente) => update({ cliente, ...FIRST_PAGE })}
        />
        <Segmented
          label="Como ver os projetos"
          value={isTable ? "tabela" : "cartoes"}
          options={VIEWS}
          onChange={(ver) => update({ ver: ver === "tabela" ? ver : null })}
          compact
        />
      </div>
      {isTable ? <ProjectTable {...filters} /> : <ProjectCards {...filters} />}
    </>
  );
}

function ProjectCards({ search, clientId }: Filters) {
  const { data, error, isPlaceholderData, refetch } = useProjectStats({
    search,
    clientId,
    sort: ["name"],
    pageSize: 100,
  });

  if (error && !data)
    return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!data)
    return (
      <div role="status" aria-label="Carregando os projetos" className={GRID}>
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-[262px] rounded-2xl" />
        ))}
      </div>
    );
  if (!data.items.length)
    return (
      <EmptyState>
        {search || clientId
          ? "Nenhum projeto encontrado."
          : "Nenhum projeto ainda."}
      </EmptyState>
    );

  return (
    <div
      aria-busy={isPlaceholderData}
      className={cn(GRID, isPlaceholderData && "opacity-50")}
    >
      {data.items.map((stats) => (
        <ProjectCard key={stats.project.id} stats={stats} />
      ))}
    </div>
  );
}
