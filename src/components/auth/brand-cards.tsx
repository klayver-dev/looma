import { ClockIcon, GitPullRequestIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const CARD =
  "absolute animate-float rounded-[14px] border border-white/13 bg-[rgb(28_24_22/0.82)] p-3.5 shadow-[0_14px_34px_rgb(0_0_0/0.32)] motion-reduce:animate-none";

const PILL = "flex items-center gap-2 rounded-[11px] px-3 py-2 whitespace-nowrap";

const RANKING = [
  { initials: "D2", color: "#a9dbb6", height: "62%" },
  { initials: "D1", color: "#a3c4f7", height: "80%" },
  { initials: "D3", color: "#dfb0e8", height: "38%" },
];

function Person({ initials, color }: { initials: string; color: string }) {
  return (
    <span
      className="grid size-6 place-items-center rounded-full text-[9px] font-semibold text-[#1b1b1f]"
      style={{ backgroundColor: color }}
    >
      {initials}
    </span>
  );
}

/** Cartões de exemplo do painel da marca. São só enfeite (VIS-07). */
export function BrandCards() {
  return (
    <div
      aria-hidden
      className="relative my-auto h-[300px] w-full max-w-[430px] text-left text-[13px] max-lg:hidden"
    >
      <div className={cn(CARD, PILL, "top-2 left-[34%] rotate-7 [animation-delay:-5s]")}>
        <ClockIcon className="size-4 text-[#f2a071]" />
        3h 15min
      </div>
      <div className={cn(CARD, "top-[70px] left-[2%] w-56 -rotate-9")}>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[rgb(110_168_254/0.14)] px-2 py-px text-xs text-[#a9c9ff] before:size-1.5 before:rounded-full before:bg-[#6ea8fe]">
            Iniciado
          </span>
          <span className="text-xs text-[#b3aaa4]">#42</span>
        </div>
        <strong className="mt-2 mb-3 block leading-[1.35] font-medium">
          Criar tela de login com biometria
        </strong>
        <div className="flex items-center justify-between">
          <Person initials="D1" color="#a3c4f7" />
          <span className="text-xs text-[#b3aaa4]">5 SP</span>
        </div>
      </div>
      <div className={cn(CARD, "top-28 right-[2%] w-[166px] rotate-10 [animation-delay:-3s]")}>
        <span className="text-xs text-[#b3aaa4]">Ranking do mês</span>
        <div className="mt-2.5 flex h-[104px] items-end gap-2.5">
          {RANKING.map(({ initials, color, height }, index) => (
            <div
              key={initials}
              className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
            >
              <div
                className={cn(
                  "w-full rounded-t-md rounded-b-[3px]",
                  index === 1 ? "bg-[#d9713a]" : "bg-white/20",
                )}
                style={{ height }}
              />
              <Person initials={initials} color={color} />
            </div>
          ))}
        </div>
      </div>
      <div className={cn(CARD, PILL, "bottom-1.5 left-[24%] rotate-6 [animation-delay:-2s]")}>
        <GitPullRequestIcon className="size-4 text-[#f2a071]" />
        PR enviada
      </div>
    </div>
  );
}
