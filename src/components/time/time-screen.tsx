"use client";

import { ColumnChart } from "@/components/common/column-chart";
import { LoadError } from "@/components/common/load-error";
import { PageHeader } from "@/components/layout/page-header";
import { ExtremesPanel } from "@/components/time/extremes-panel";
import { RunningPanel } from "@/components/time/running-panel";
import { TimeAverages } from "@/components/time/time-averages";
import { TimeFiltersBar } from "@/components/time/time-filters-bar";
import { TimeMetrics } from "@/components/time/time-metrics";
import { TimeTable } from "@/components/time/time-table";
import { Help } from "@/components/ui/help";
import { TitledPanel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/contexts/session-context";
import { useTimeFilters } from "@/hooks/time/use-time-filters";
import { useTimeSummary } from "@/hooks/time/use-time-queries";
import { cn } from "@/lib/utils";
import type { TimeSummary } from "@/types/api";
import type { TimeFilters } from "@/types/time-filters";
import { formatMonth } from "@/utils/dates";
import { formatHours } from "@/utils/duration";
import { TIME_PER_POINT_HELP } from "@/utils/help-texts";

const SHOWN = 5;

/** O dev vê a mesma tela, só com o tempo dele (TEL-61). */
export function TimeHeader() {
  const { isAdmin } = useSession();
  return <PageHeader title={isAdmin ? "Tempo" : "Meu tempo"} />;
}

export function TimeScreen() {
  const controls = useTimeFilters();

  return (
    <>
      <TimeFiltersBar controls={controls} />
      <Summary filters={controls.filters} />
      <h2 className="mt-6 mb-3 text-[15px] font-semibold">
        Todas as tarefas do período
      </h2>
      <TimeTable filters={controls.filters} />
      <p className="mt-3 text-ink-soft">
        O tempo é corrido: conta noite e fim de semana. Tarefas pessoais ficam
        de fora.
      </p>
    </>
  );
}

function Summary({ filters }: { filters: TimeFilters }) {
  const { data, error, refetch, dataUpdatedAt, isPlaceholderData } =
    useTimeSummary(filters);

  if (error && !data)
    return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!data) return <TimeSkeleton />;

  // Com poucas tarefas, a mesma não aparece nas duas listas.
  const slowCount = Math.min(SHOWN, Math.ceil(data.completedTasks / 2));
  const fastCount = Math.min(SHOWN, Math.floor(data.completedTasks / 2));

  return (
    <div
      aria-busy={isPlaceholderData}
      className={cn("transition-opacity", isPlaceholderData && "opacity-50")}
    >
      <TimeMetrics summary={data} />
      <div className="mt-3.5 grid gap-3.5 @min-[900px]:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-3.5">
          <RunningPanel tasks={data.running} loadedAt={dataUpdatedAt} />
          <MonthlyPanel months={data.secondsPerPointByMonth} />
        </div>
        <div className="flex min-w-0 flex-col gap-3.5">
          <ExtremesPanel
            title="Mais demoradas"
            times={data.slowest.slice(0, slowCount)}
          />
          <ExtremesPanel
            title="Mais rápidas"
            times={data.fastest.slice(0, fastCount)}
          />
        </div>
      </div>
      <TimeAverages summary={data} />
    </div>
  );
}

function MonthlyPanel({
  months,
}: {
  months: TimeSummary["secondsPerPointByMonth"];
}) {
  return (
    <TitledPanel
      title={
        <>
          Tempo por ponto em cada mês{" "}
          <Help about="o tempo por ponto">{TIME_PER_POINT_HELP}</Help>
        </>
      }
    >
      <ColumnChart
        label="Tempo por ponto em cada mês"
        columns={months.map(({ month, seconds }) => ({
          id: month,
          label: formatMonth(`${month}-01`),
          value: seconds ?? 0,
          text: seconds === null ? "-" : formatHours(seconds),
          tip: [
            seconds === null
              ? "Sem entregas"
              : `${formatHours(seconds)} por ponto`,
          ],
        }))}
      />
    </TitledPanel>
  );
}

function TimeSkeleton() {
  return (
    <div role="status" aria-label="Carregando os tempos">
      <Skeleton className="h-[110px] rounded-xl" />
      <div className="mt-3.5 grid gap-3.5 @min-[900px]:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    </div>
  );
}
