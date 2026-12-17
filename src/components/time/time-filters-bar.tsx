"use client";

import { FilterSelect } from "@/components/common/filter-select";
import { PeriodFilter } from "@/components/common/period-filter";
import { useSession } from "@/contexts/session-context";
import { useProjects } from "@/hooks/projects/use-projects-queries";
import { useMembers } from "@/hooks/team/use-team-queries";
import type { useTimeFilters } from "@/hooks/time/use-time-filters";

const PERIODS = [
  { value: "tudo", label: "Desde o início" },
  { value: "mes", label: "Este mês" },
  { value: "semana", label: "Esta semana" },
  { value: "datas", label: "Escolher datas" },
] as const;

/** Pessoa, projeto e período (TEL-59). */
export function TimeFiltersBar({
  controls,
}: {
  controls: ReturnType<typeof useTimeFilters>;
}) {
  const { isAdmin } = useSession();
  const members = useMembers();
  const projects = useProjects();

  return (
    <div className="mb-3.5 flex flex-wrap items-center gap-2">
      {isAdmin && (
        <FilterSelect
          label="Todo o time"
          noneLabel="Todo o time"
          value={controls.personId}
          options={(members.data ?? []).map(({ id, name }) => ({
            value: id,
            label: name,
          }))}
          onChange={controls.setPerson}
        />
      )}
      <FilterSelect
        label="Todos os projetos"
        noneLabel="Todos os projetos"
        value={controls.projectId}
        options={(projects.data?.items ?? [])
          .filter(({ personal }) => !personal)
          .map(({ id, name }) => ({ value: id, label: name }))}
        onChange={controls.setProject}
      />
      <PeriodFilter period={controls.period} options={PERIODS} />
    </div>
  );
}
