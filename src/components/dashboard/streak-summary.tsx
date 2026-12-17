"use client";

import { Flame } from "@/components/common/flame";
import { Help } from "@/components/ui/help";
import { TitledPanel } from "@/components/ui/panel";
import { useRanking } from "@/hooks/ranking/use-ranking-queries";
import type { StreakGoal } from "@/types/api";
import { toDay } from "@/utils/dates";
import { periodRange } from "@/utils/period";
import { goalText, streakText, todayText } from "@/utils/streak";

interface StreakSummaryProps {
  streak: number;
  goal: StreakGoal;
}

/** Fogo da pessoa, com o que falta hoje. */
export function StreakSummary({ streak, goal }: StreakSummaryProps) {
  const today = toDay(new Date());
  // Os dias da semana, com folga e fim de semana, só vêm no ranking.
  const { data: ranking } = useRanking(periodRange("mes", today, null, null));

  return (
    <TitledPanel
      title={
        <>
          Seu foguinho{" "}
          <Help about="o foguinho">
            {`Para manter o fogo aceso, finalize ${goalText(goal)}.`}
          </Help>
        </>
      }
    >
      <div className="flex min-h-[190px] items-center justify-center gap-[22px]">
        <Flame size="lg" off={!streak} />
        <div>
          <b className="block text-[30px] leading-[1.2] font-semibold tabular-nums">
            {streakText(streak, goal)}
          </b>
          <span className="text-ink-soft">
            {streak === 1
              ? "com a meta feita"
              : `${goal.period === "day" ? "seguidos" : "seguidas"} com a meta feita`}
          </span>
          {ranking && (
            <p className="mt-3">{todayText(ranking.me.week, goal, today)}</p>
          )}
        </div>
      </div>
    </TitledPanel>
  );
}
