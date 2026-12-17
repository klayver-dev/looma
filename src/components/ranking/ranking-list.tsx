"use client";

import { useState } from "react";

import { Flame } from "@/components/common/flame";
import { PersonAvatar } from "@/components/common/person-avatar";
import { RankingTasks } from "@/components/ranking/ranking-tasks";
import { Panel } from "@/components/ui/panel";
import type { RankingEntry, StreakGoal } from "@/types/api";
import type { DayRange } from "@/types/period";
import { streakText } from "@/utils/streak";
import { plural } from "@/utils/text";

interface RankingListProps {
  entries: readonly RankingEntry[];
  range: DayRange;
  goal: StreakGoal;
}

/** Quem ficou fora do pódio. Cada linha abre as tarefas da pessoa. */
export function RankingList({ entries, range, goal }: RankingListProps) {
  return (
    <Panel className="overflow-hidden">
      {entries.map((entry) => (
        <RankingRow key={entry.person.id} entry={entry} range={range} goal={goal} />
      ))}
    </Panel>
  );
}

function RankingRow({
  entry: { person, position, points, completedTasks, streak },
  range,
  goal,
}: {
  entry: RankingEntry;
  range: DayRange;
  goal: StreakGoal;
}) {
  const [open, setOpen] = useState(false);
  return (
    <details
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="[&+&]:border-t [&+&]:border-line"
    >
      <summary className="flex cursor-pointer list-none items-center gap-[13px] px-4 py-3 outline-none hover:bg-panel-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-light [&::-webkit-details-marker]:hidden">
        <span className="w-[30px] text-[17px] font-semibold">{position}º</span>
        <PersonAvatar person={person} />
        <span className="min-w-0 flex-1">
          <strong className="block font-semibold wrap-anywhere">
            {person.name}
          </strong>
          <small className="block text-xs text-ink-soft tabular-nums">
            {plural(completedTasks, "tarefa", "tarefas")}
          </small>
        </span>
        {streak > 1 && (
          <span
            title={`${streakText(streak, goal)} com a meta feita`}
            className="flex items-center gap-[3px]"
          >
            <Flame />
            <b className="font-semibold tabular-nums">{streak}</b>
          </span>
        )}
        <span className="text-lg font-semibold whitespace-nowrap tabular-nums">
          {points} pts
        </span>
      </summary>
      {open && (
        <div className="px-4 pb-3 @min-[520px]:pl-[94px]">
          <RankingTasks personId={person.id} range={range} />
        </div>
      )}
    </details>
  );
}
