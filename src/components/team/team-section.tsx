import type { ReactNode } from "react";

/** Grupo do time, com o nome e a quantidade. */
export function TeamSection({
  title,
  count,
  children,
}: {
  title: string;
  count?: number;
  children: ReactNode;
}) {
  return (
    <section className="mb-7">
      <h2 className="mb-2.5 flex items-center gap-2 text-[15px] font-semibold">
        {title}
        {count !== undefined && (
          <span className="min-w-[26px] rounded-xl bg-panel-2 px-[7px] text-center text-xs leading-6 font-normal tabular-nums">
            {count}
          </span>
        )}
      </h2>
      {children}
    </section>
  );
}

export const TEAM_GRID =
  "grid grid-cols-[repeat(auto-fill,minmax(min(268px,100%),1fr))] gap-3.5";
