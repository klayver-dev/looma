import { CheckIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { StreakDay, StreakGoal } from "@/types/api";
import { toDay } from "@/utils/dates";
import { streakDayState, type StreakDayState } from "@/utils/streak";

const NAMES = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

const STATES: Record<StreakDayState, { text: string; mark: string }> = {
  met: { text: "meta feita", mark: "bg-brand text-on-brand" },
  missed: {
    text: "meta não feita",
    mark: "bg-[color-mix(in_srgb,var(--brand)_24%,var(--panel-2))] text-[color-mix(in_srgb,var(--brand)_78%,var(--ink))]",
  },
  off: { text: "não conta", mark: "" },
  today: { text: "hoje, meta ainda não feita", mark: "bg-transparent" },
  future: { text: "ainda não chegou", mark: "" },
};

interface StreakWeekProps {
  /** De segunda a domingo. */
  week: readonly StreakDay[];
  goal: StreakGoal;
}

/** Dias desta semana, com check nos que já passaram (TEL-71 e TEL-72). */
export function StreakWeek({ week, goal }: StreakWeekProps) {
  const today = toDay(new Date());
  const daily = goal.period === "day";

  return (
    <div>
      <ul
        aria-label="Dias desta semana"
        className="grid grid-cols-7 rounded-[13px] bg-panel-2 px-2 py-3 text-center text-xs text-ink-soft"
      >
        {week.map((item, index) => {
          const state = streakDayState(item, goal, today);
          return (
            <li
              key={item.day}
              className={cn(
                state === "met" && "text-ink",
                item.day === today && "font-semibold text-ink",
                state === "off" && "opacity-45",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "mx-auto mb-[5px] grid size-[26px] place-items-center rounded-full bg-[color-mix(in_srgb,var(--ink)_9%,transparent)]",
                  STATES[state].mark,
                )}
              >
                {state === "today" && (
                  <svg
                    viewBox="0 0 28 28"
                    className="size-7 -rotate-90 fill-none stroke-brand stroke-[2.4] [stroke-dasharray:52_80] [stroke-linecap:round]"
                  >
                    <circle cx="14" cy="14" r="12.5" />
                  </svg>
                )}
                {(state === "met" || state === "missed") && (
                  <CheckIcon strokeWidth={2.8} className="size-[17px]" />
                )}
              </span>
              {NAMES[index]}
              <span className="sr-only">: {STATES[state].text}</span>
            </li>
          );
        })}
      </ul>
      <p
        aria-hidden
        className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-soft"
      >
        <span className="size-[11px] rounded-full bg-brand" />
        {daily ? "Meta feita" : "Entregou tarefa"}
        <span className="ml-2.5 size-[11px] rounded-full bg-[color-mix(in_srgb,var(--brand)_24%,var(--panel-2))]" />
        {daily ? "Meta não feita" : "Dia sem entrega"}
      </p>
    </div>
  );
}
