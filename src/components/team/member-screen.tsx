"use client";

import Link from "next/link";

import { LoadError } from "@/components/common/load-error";
import { PeriodFilter } from "@/components/common/period-filter";
import { PersonAvatar } from "@/components/common/person-avatar";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { StatusTabs } from "@/components/tasks/status-tabs";
import { TaskViews, TaskViewSwitch } from "@/components/tasks/task-views";
import { LevelSelect } from "@/components/team/level-select";
import { MemberCharts } from "@/components/team/member-charts";
import { MemberMetrics } from "@/components/team/member-metrics";
import { MemberRecords } from "@/components/team/member-records";
import { RemoveMemberButton } from "@/components/team/remove-member-button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRanking } from "@/hooks/ranking/use-ranking-queries";
import { useTaskFilters } from "@/hooks/tasks/use-task-filters";
import {
  useMemberAnalysis,
  useMemberStats,
} from "@/hooks/team/use-team-queries";
import { usePeriod } from "@/hooks/use-period";
import { ROUTES } from "@/lib/routes";
import type { MemberAnalysis } from "@/types/api";
import { formatDaysAgo, toDay } from "@/utils/dates";

const KINDS = ["tudo", "mes", "semana"] as const;
const OPTIONS = [
  { value: "tudo", label: "Desde o início" },
  { value: "mes", label: "Este mês" },
  { value: "semana", label: "Esta semana" },
] as const;

/** Análise de uma pessoa do time. Só o admin vê (TEL-42 e TEL-55). */
export function MemberScreen({ personId }: { personId: string }) {
  const period = usePeriod(KINDS);
  const { data, error, refetch, isPlaceholderData } = useMemberAnalysis(
    personId,
    period.range,
  );
  const { data: ranking } = useRanking(period.range);

  return (
    <>
      <PageHeader
        title={
          <>
            <Link
              href={ROUTES.team}
              className="rounded-sm font-normal text-ink-soft outline-none hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-light"
            >
              Time
            </Link>
            <span className="font-normal text-ink-soft"> / </span>
            {data?.person.name ?? "Pessoa"}
          </>
        }
      />
      <PageBody>
        {error && !data ? (
          <LoadError error={error} onRetry={() => void refetch()} />
        ) : !data ? (
          <MemberSkeleton />
        ) : (
          <>
            <MemberSummary analysis={data} />
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
              <PeriodFilter period={period} options={OPTIONS} />
              <RankingPlace position={data.rankingPosition} />
            </div>
            <div
              aria-busy={isPlaceholderData}
              className={isPlaceholderData ? "opacity-50" : undefined}
            >
              <MemberMetrics
                analysis={data}
                teamPoints={ranking?.entries.reduce(
                  (sum, { points }) => sum + points,
                  0,
                )}
              />
              <MemberRecords analysis={data} />
              <p className="mb-[18px] text-ink-soft">
                O tempo é corrido: conta noite e fim de semana. Tarefas pessoais
                ficam de fora.
              </p>
              <MemberCharts analysis={data} />
            </div>
            <MemberTasks personId={personId} />
          </>
        )}
      </PageBody>
    </>
  );
}

/** A mesma busca dos cartões, que já costuma estar carregada. */
const useTeamStats = () => useMemberStats({ sort: ["name"], pageSize: 100 });

function MemberSummary({
  analysis: { person, level },
}: {
  analysis: MemberAnalysis;
}) {
  const { data: team } = useTeamStats();
  const stats = team?.items.find((member) => member.person.id === person.id);
  const admins = team?.items.filter((member) => member.level === "admin");
  // Precisa existir pelo menos um admin (PES-14).
  const isLastAdmin = level === "admin" && admins?.length === 1;

  return (
    <div className="mb-[18px] flex flex-wrap items-center gap-x-4 gap-y-3">
      <PersonAvatar person={person} size="xl" />
      <div className="min-w-0 flex-1 wrap-anywhere">
        <h2 className="text-lg font-semibold">{person.name}</h2>
        {stats && (
          <p className="text-ink-soft">
            {stats.email} ·{" "}
            {stats.lastDeliveryAt
              ? `Última entrega ${formatDaysAgo(stats.lastDeliveryAt, toDay(new Date()))}`
              : "Ainda não entregou"}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <LevelSelect person={person} level={level} isLastAdmin={isLastAdmin} />
        {team && !isLastAdmin && <RemoveMemberButton person={person} />}
      </div>
    </div>
  );
}

function RankingPlace({ position }: { position: number | null }) {
  const { data: team } = useTeamStats();
  if (!position)
    return (
      <span className="text-ink-soft">Sem pontos no ranking do mês</span>
    );
  return (
    <span className="text-ink-soft">
      {position}º {team && `de ${team.pagination.totalItems} `}no ranking do mês
    </span>
  );
}

/** Todas as tarefas da pessoa, em qualquer status. */
function MemberTasks({ personId }: { personId: string }) {
  const { statusId, setFilter, view, setView } = useTaskFilters();
  const filters = { assigneeId: personId };

  return (
    <section>
      <div className="mt-[22px] mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold">Tarefas</h2>
        <TaskViewSwitch view={view} onChange={setView} />
      </div>
      <StatusTabs
        filters={filters}
        statusId={statusId}
        onChange={(status) => setFilter({ status })}
      />
      <TaskViews
        view={view}
        filters={filters}
        statusId={statusId}
        isFiltered={Boolean(statusId)}
      />
    </section>
  );
}

function MemberSkeleton() {
  return (
    <div role="status" aria-label="Carregando a pessoa">
      <Skeleton className="mb-[18px] h-[68px]" />
      <Skeleton className="mb-3.5 h-10 max-w-[340px]" />
      <Skeleton className="h-[98px]" />
      <Skeleton className="mt-3.5 h-60" />
    </div>
  );
}
