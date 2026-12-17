import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  /** Em tela estreita, mostra só os ícones. */
  compact?: boolean;
  className?: string;
}

/** Seletor do Figma: poucas opções lado a lado, uma ativa por vez. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  compact = false,
  className,
}: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex gap-[3px] rounded-[10px] border border-line bg-panel p-[3px]",
        className,
      )}
    >
      {options.map(({ value: option, label: text, icon: Icon }) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          aria-label={text}
          onClick={() => onChange(option)}
          className="flex min-h-8 cursor-pointer items-center justify-center gap-[7px] rounded-[7px] px-3 text-sm text-ink-soft outline-none hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-light aria-pressed:bg-panel-2 aria-pressed:font-medium aria-pressed:text-ink aria-pressed:shadow-[inset_0_-2px_0_var(--brand)]"
        >
          {Icon && <Icon aria-hidden className="size-[17px] shrink-0" />}
          <span className={compact ? "max-sm:hidden" : undefined}>{text}</span>
        </button>
      ))}
    </div>
  );
}
