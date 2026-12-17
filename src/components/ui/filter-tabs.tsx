import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface FilterTab<T extends string> {
  value: T;
  label: string;
  count?: number;
  icon?: ReactNode;
}

interface FilterTabsProps<T extends string> {
  label: string;
  value: T;
  tabs: readonly FilterTab<T>[];
  onChange: (value: T) => void;
  className?: string;
}

/** Abas que filtram uma lista e mostram a quantidade de cada opção. */
export function FilterTabs<T extends string>({
  label,
  value,
  tabs,
  onChange,
  className,
}: FilterTabsProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "flex gap-1 overflow-x-auto border-b border-line",
        className,
      )}
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          aria-pressed={tab.value === value}
          onClick={() => onChange(tab.value)}
          className="flex min-h-[38px] shrink-0 cursor-pointer items-center gap-[7px] px-[11px] pt-[7px] pb-[9px] text-sm whitespace-nowrap text-ink-soft outline-none hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-light aria-pressed:font-medium aria-pressed:text-ink aria-pressed:shadow-[inset_0_-2px_0_var(--brand)]"
        >
          {tab.icon}
          {tab.label}
          {tab.count !== undefined && (
            <span className="text-xs font-normal text-ink-soft tabular-nums">
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
