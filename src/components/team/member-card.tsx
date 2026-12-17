import Link from "next/link";

import { PersonAvatar } from "@/components/common/person-avatar";
import { Dot } from "@/components/ui/chip";
import { Progress } from "@/components/ui/progress";
import { ROUTES } from "@/lib/routes";
import type { MemberStats } from "@/types/api";
import { formatDaysAgo, toDay } from "@/utils/dates";
import { LEVEL_LABELS } from "@/utils/level-labels";

export const TEAM_CARD_STYLES =
  "flex min-w-0 flex-col gap-3 rounded-2xl border border-line bg-panel p-[18px] text-left outline-none";

/** Cartão da pessoa, que leva à análise dela (TEL-42 e TEL-48). */
export function MemberCard({ member }: { member: MemberStats }) {
  const { person, level, currentTasks, monthProgress } = member;

  return (
    <Link
      href={ROUTES.member(person.id)}
      className={`${TEAM_CARD_STYLES} hover:border-ink-soft focus-visible:outline-2 focus-visible:outline-brand-light`}
    >
      <span className="flex min-w-0 items-center gap-3.5">
        <PersonAvatar person={person} size="xl" className="size-14 text-[17px]" />
        <span className="min-w-0 wrap-anywhere">
          <strong className="block text-base font-semibold">
            {person.name}
          </strong>
          <span className="text-ink-soft">{LEVEL_LABELS[level]}</span>
        </span>
      </span>
      <span className="mt-1 block">
        <Progress
          value={monthProgress}
          label={`Andamento do mês de ${person.name}`}
        />
        <span className="mt-2 flex justify-between gap-2 text-[13px]">
          <span>Entregue no mês</span>
          <span className="text-ink-soft tabular-nums">{monthProgress}%</span>
        </span>
      </span>
      <CurrentTask tasks={currentTasks} />
      <span className="mt-0.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-[11px] text-[13px]">
        <span>
          <b className="text-[15px] font-semibold tabular-nums">
            {member.points}
          </b>{" "}
          pontos no total
        </span>
        <span className="text-ink-soft">
          {member.lastDeliveryAt
            ? `Entregou ${formatDaysAgo(member.lastDeliveryAt, toDay(new Date()))}`
            : "Ainda não entregou"}
        </span>
      </span>
    </Link>
  );
}

function CurrentTask({ tasks }: { tasks: MemberStats["currentTasks"] }) {
  const style =
    "flex min-w-0 items-center gap-[9px] rounded-2xl border border-line px-3 py-1 text-[13px]";
  if (!tasks.length)
    return (
      <span className={`${style} text-ink-soft`}>
        <span
          aria-hidden
          className="size-[9px] shrink-0 rounded-full border-[1.5px] border-dashed border-ink-soft"
        />
        Nenhuma tarefa iniciada
      </span>
    );
  return (
    <span className={style}>
      <Dot color="blue" />
      <span className="min-w-0 flex-1 truncate">{tasks[0].name}</span>
      {tasks.length > 1 && (
        <b className="font-semibold">+{tasks.length - 1}</b>
      )}
    </span>
  );
}
