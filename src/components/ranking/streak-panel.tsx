"use client";

import { Flame } from "@/components/common/flame";
import { PersonAvatar } from "@/components/common/person-avatar";
import { StreakWeek } from "@/components/ranking/streak-week";
import { Help } from "@/components/ui/help";
import { Panel, TitledPanel } from "@/components/ui/panel";
import { Progress } from "@/components/ui/progress";
import { useSession } from "@/contexts/session-context";
import type { Ranking } from "@/types/api";
import { toDay } from "@/utils/dates";
import { goalText, streakText, todayText } from "@/utils/streak";

/** Coluna da direita do ranking: o fogo da pessoa e o do time (TEL-66). */
export function StreakPanel({ ranking }: { ranking: Ranking }) {
  const { entries } = ranking;
  const { streakGoal: goal, week } = ranking.me;
  const { me } = useSession();
  const mine = entries.find(({ person }) => person.id === me.id);
  const streak = mine?.streak ?? 0;
  const burning = entries
    .filter((entry) => entry.streak > 0)
    .sort((a, b) => b.streak - a.streak);
  const daily = goal.period === "day";

  return (
    <aside className="flex min-w-0 flex-col gap-3.5">
      <Panel className="flex flex-col gap-4 overflow-hidden p-4">
        <div className="flex flex-col items-center rounded-[14px] bg-panel-2 bg-[radial-gradient(circle_at_50%_42%,color-mix(in_srgb,var(--brand)_17%,transparent),transparent_62%)] px-2.5 pt-5 pb-3.5 text-center">
          <Flame size="lg" off={!streak} className="-mt-[22px]" />
          <b className="mt-2 text-[26px] leading-tight font-semibold tabular-nums">
            {streakText(streak, goal)}
          </b>
          <span className="flex items-center gap-1.5 text-ink-soft">
            {streak === 1
              ? "com a meta feita"
              : `${daily ? "seguidos" : "seguidas"} com a meta feita`}
            <Help about="a sequência">
              {`Para manter o fogo aceso, finalize ${goalText(goal)}. Se não bater a meta, a contagem volta para zero. Só contam tarefas de cliente.`}
            </Help>
          </span>
          <span className="mt-2 text-[13px]">
            {todayText(week, goal, toDay(new Date()))}
          </span>
        </div>
        <PointsToFirst
          points={mine?.points ?? 0}
          first={entries[0]?.points ?? 0}
          missing={ranking.me.pointsToFirst}
        />
        <StreakWeek week={week} goal={goal} />
      </Panel>
      {burning.length > 0 && (
        <TitledPanel title="Sequências do time">
          <ul>
            {burning.map(({ person, streak: count }) => (
              <li key={person.id} className="flex items-center gap-[11px] py-[7px]">
                <PersonAvatar person={person} />
                <span className="min-w-0 flex-1 wrap-anywhere">
                  {person.name}
                </span>
                <span className="flex items-center gap-[3px] whitespace-nowrap">
                  <Flame />
                  <b className="font-semibold tabular-nums">
                    {streakText(count, goal)}
                  </b>
                </span>
              </li>
            ))}
          </ul>
        </TitledPanel>
      )}
    </aside>
  );
}

interface PointsToFirstProps {
  points: number;
  first: number;
  missing: number;
}

function PointsToFirst({ points, first, missing }: PointsToFirstProps) {
  return (
    <div>
      <p className="mb-[7px] text-[17px] tabular-nums">
        <b className="text-[30px] font-semibold">{points}</b>{" "}
        <span className="text-ink-soft">/ {first} pontos</span>
      </p>
      <Progress
        value={first ? (points / first) * 100 : 0}
        label="Seus pontos perto dos pontos do 1º lugar"
        className="h-3 rounded-[7px]"
      />
      <small className="mt-[7px] block text-[13px] text-ink-soft">
        {!first
          ? "Ninguém pontuou no período."
          : missing > 0
            ? `${missing === 1 ? "Falta 1 ponto" : `Faltam ${missing} pontos`} para alcançar o 1º lugar.`
            : "Você está em 1º lugar."}
      </small>
    </div>
  );
}
