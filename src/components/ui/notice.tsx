import type { ReactNode } from "react";

interface NoticeProps {
  children: ReactNode;
  action?: ReactNode;
}

/** Faixa laranja fraca que chama para uma ação. */
export function Notice({ children, action }: NoticeProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[11px] border border-[color-mix(in_srgb,var(--brand)_45%,var(--line))] bg-[color-mix(in_srgb,var(--brand)_8%,var(--panel))] py-2 pr-2.5 pl-3.5 text-sm">
      <p>{children}</p>
      {action}
    </div>
  );
}
