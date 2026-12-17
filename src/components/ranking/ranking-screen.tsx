"use client";

import { useState } from "react";

import { LoadError } from "@/components/common/load-error";
import { PeriodFilter } from "@/components/common/period-filter";
import { Podium } from "@/components/ranking/podium";
import { RankingList } from "@/components/ranking/ranking-list";
import { RankingTasks } from "@/components/ranking/ranking-tasks";
import { StreakPanel } from "@/components/ranking/streak-panel";
import { EmptyState, Panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { useRanking } from "@/hooks/ranking/use-ranking-queries";
import { usePeriod } from "@/hooks/use-period";
import { cn } from "@/lib/utils";
import type { Ranking } from "@/types/api";
import { formatDayMonth } from "@/utils/dates";

/** O ranking abre no mês atual (RNK-02). */
const KINDS = ["mes", "semana", "datas"] as const;
const OPTIONS = [
  { value: "semana", label: "Semana" },
  { value: "mes", label: "Mês" },
  { value: "datas", label: "Escolher datas" },
] as const;

/** Pontos do time no período, com o pódio e as tarefas de cada pessoa. */
export function RankingScreen() {
  const period = usePeriod(KINDS);
  const { data, error, refetch, isPlaceholderData } = useRanking(period.range);

  return (
    <>
      <div className="mb-[18px] flex flex-wrap items-center gap-2.5">
        <PeriodFilter period={period} options={OPTIONS} />
        {period.kind !== "datas" && period.range.from && (
          <span className="text-ink-soft">
            {formatDayMonth(period.range.from)} até hoje
          </span>
        )}
      </div>
      {error && !data ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <RankingSkeleton />
      ) : (
        <div
          aria-busy={isPlaceholderData}
          className={cn(
            "grid items-start gap-[22px] @min-[980px]:grid-cols-[minmax(0,1fr)_330px]",
            isPlaceholderData && "opacity-50",
          )}
        >
          <Standings
            // Outro período monta de novo: fecha as tarefas e sobe o pódio.
            key={`${data.period.from} ${data.period.to}`}
            ranking={data}
          />
          <StreakPanel ranking={data} />
        </div>
      )}
    </>
  );
}

function Standings({ ranking: { entries, period, me } }: { ranking: Ranking }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const podium = entries.filter(({ points }) => points > 0).slice(0, 3);
  const others = entries.filter((entry) => !podium.includes(entry));
  const open = podium.find(({ person }) => person.id === openId);

  return (
    <section className="min-w-0">
      {podium.length ? (
        <Podium
          entries={podium}
          openId={openId}
          onToggle={(id) => setOpenId(id === openId ? null : id)}
        />
      ) : (
        <div className="mb-3.5">
          <EmptyState>Ninguém entregou tarefa nesse período ainda.</EmptyState>
        </div>
      )}
      {open && (
        <Panel className="mt-1.5 mb-3.5 px-[17px] py-[15px]">
          <h2 className="mb-2 text-[15px] font-semibold">
            Tarefas de {open.person.name}
          </h2>
          <RankingTasks personId={open.person.id} range={period} />
        </Panel>
      )}
      {others.length > 0 && (
        <RankingList entries={others} range={period} goal={me.streakGoal} />
      )}
      <p className="mt-3 text-ink-soft">
        Clique em uma pessoa para ver as tarefas que deram os pontos.
      </p>
    </section>
  );
}

function RankingSkeleton() {
  return (
    <div role="status" aria-label="Carregando o ranking">
      <div className="mx-auto grid max-w-[680px] grid-cols-3 items-end gap-2">
        <Skeleton className="h-56" />
        <Skeleton className="h-80" />
        <Skeleton className="h-48" />
      </div>
      <Skeleton className="mt-4 h-16" />
    </div>
  );
}
