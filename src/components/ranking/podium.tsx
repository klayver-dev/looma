import Image from "next/image";

import { PersonAvatar } from "@/components/common/person-avatar";
import { cn } from "@/lib/utils";
import type { RankingEntry } from "@/types/api";
import { plural } from "@/utils/text";

/** Lugar no pódio: o 1º no meio, o 2º à esquerda e o 3º à direita. */
const PLACES = [
  {
    item: "col-start-2 motion-safe:[animation-delay:.32s]",
    avatar: "size-[94px] text-[27px] @max-[520px]:size-[76px]",
    name: "text-lg @max-[520px]:text-base",
    step: "h-44 text-[76px] @max-[520px]:h-[134px]",
  },
  {
    item: "col-start-1 motion-safe:[animation-delay:.18s]",
    avatar: "size-[74px] text-[22px] @max-[520px]:size-[58px]",
    name: "text-base @max-[520px]:text-sm",
    step: "h-28 text-[50px] @max-[520px]:h-[84px]",
  },
  {
    item: "col-start-3 motion-safe:[animation-delay:.05s]",
    avatar: "size-[74px] text-[22px] @max-[520px]:size-[58px]",
    name: "text-base @max-[520px]:text-sm",
    step: "h-[84px] text-[40px] @max-[520px]:h-[62px]",
  },
] as const;

interface PodiumProps {
  /** Até três pessoas, só quem pontuou (TEL-64). */
  entries: readonly RankingEntry[];
  openId: string | null;
  onToggle: (personId: string) => void;
}

/** Os três primeiros. Todos os empatados em 1º usam a coroa (TEL-64). */
export function Podium({ entries, openId, onToggle }: PodiumProps) {
  return (
    <ol className="mx-auto grid max-w-[680px] grid-cols-[1fr_1.18fr_1fr] items-end pt-[34px]">
      {entries.map(({ person, position, points, completedTasks }, index) => {
        const place = PLACES[index];
        const first = position === 1;
        const tasks = plural(completedTasks, "tarefa", "tarefas");
        return (
          <li
            key={person.id}
            className={cn(
              "row-start-1 min-w-0 motion-safe:animate-[rise_.6s_cubic-bezier(.2,.8,.25,1)_both]",
              place.item,
            )}
          >
            <button
              type="button"
              aria-expanded={person.id === openId}
              aria-label={`${position}º lugar: ${person.name}, ${points} pontos, ${tasks}. Ver tarefas`}
              onClick={() => onToggle(person.id)}
              className="group flex w-full cursor-pointer flex-col items-center rounded-[14px] text-center outline-none focus-visible:outline-2 focus-visible:outline-brand-light"
            >
              <span className="relative block">
                {first && (
                  <Image
                    src="/img/coroa-fundo-transparente.png"
                    alt=""
                    width={62}
                    height={50}
                    className="pointer-events-none absolute bottom-[calc(100%-13px)] left-1/2 z-1 h-auto w-[66%] -translate-x-1/2 origin-bottom drop-shadow-[0_3px_4px_rgb(0_0_0/.35)] motion-safe:animate-[crown_3.6s_ease-in-out_infinite]"
                  />
                )}
                <PersonAvatar
                  person={person}
                  className={cn(
                    place.avatar,
                    "group-hover:brightness-106",
                    first &&
                      "shadow-[0_0_0_3px_var(--page),0_0_0_5px_#e2ac2e]",
                  )}
                />
                {!first && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute -top-[3px] -right-[5px] grid size-[27px] place-items-center rounded-full border-2 border-page text-[13px] font-bold text-[#22201d]",
                      position === 2
                        ? "bg-[linear-gradient(145deg,#f2f3f6,#a5abb8)]"
                        : "bg-[linear-gradient(145deg,#eeb489,#b06a36)]",
                    )}
                  >
                    {position}
                  </span>
                )}
              </span>
              <strong
                className={cn(
                  "mt-[11px] max-w-full leading-[1.3] font-semibold wrap-anywhere decoration-brand underline-offset-4 group-aria-expanded:underline",
                  place.name,
                )}
              >
                {person.name}
              </strong>
              <span
                className={cn(
                  "mt-2 mb-[5px] rounded-[9px] px-[13px] py-[5px] text-base font-semibold tabular-nums @max-[520px]:px-2.5 @max-[520px]:py-1 @max-[520px]:text-sm",
                  first
                    ? "bg-[linear-gradient(100deg,var(--brand),var(--brand-light))] text-on-brand"
                    : "bg-panel-2",
                )}
              >
                {points} pts
              </span>
              <span className="text-[13px] text-ink-soft tabular-nums">
                {tasks}
              </span>
              <Step first={first} className={place.step}>
                {position}
              </Step>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function Step({
  first,
  className,
  children,
}: {
  first: boolean;
  className: string;
  children: number;
}) {
  const mix = (percent: number) =>
    `color-mix(in srgb, var(${first ? "--brand" : "--ink"}) ${percent}%, var(--page))`;
  return (
    <span
      aria-hidden
      className={cn(
        "relative mt-[30px] grid w-full place-items-center leading-none font-semibold text-[color-mix(in_srgb,var(--ink)_42%,transparent)]",
        className,
      )}
      style={{
        background: `linear-gradient(${mix(first ? 30 : 13)}, transparent)`,
      }}
    >
      <span
        className="absolute inset-x-0 bottom-full h-[17px] [clip-path:polygon(11%_0,89%_0,100%_100%,0_100%)]"
        style={{ background: mix(first ? 46 : 20) }}
      />
      {children}
    </span>
  );
}
