"use client";

import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface PreviewOptionsProps<T extends string> {
  value: T;
  options: readonly { value: T; label: string; preview: ReactNode }[];
  onChange: (value: T) => void;
}

/** Escolha em que cada opção mostra uma miniatura de como fica. */
export function PreviewOptions<T extends string>({
  value,
  options,
  onChange,
}: PreviewOptionsProps<T>) {
  const name = useId();
  return (
    <div className="grid grid-cols-[repeat(3,minmax(0,168px))] gap-3.5 max-sm:gap-2.5">
      {options.map((option) => (
        <label
          key={option.value}
          className="flex cursor-pointer flex-col gap-2 rounded-xl border border-line bg-panel p-2 text-center text-[13px] hover:border-ink-soft has-checked:border-brand has-checked:bg-[color-mix(in_srgb,var(--brand)_10%,var(--panel))] has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-light"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          <span
            aria-hidden
            className="relative block aspect-16/10 w-full overflow-hidden rounded-lg"
          >
            {option.preview}
          </span>
          {option.label}
        </label>
      ))}
    </div>
  );
}

// As cores são fixas: a miniatura mostra o tema dela, e não o da tela.
const SCREEN_COLORS = {
  dark: { page: "bg-[#1b1b1e]", block: "bg-[#34343a]", text: "bg-[#5b5b64]" },
  light: { page: "bg-white", block: "bg-[#e6e6ea]", text: "bg-[#b9b9c2]" },
} as const;

/** Miniatura de uma tela do Looma em um dos temas. */
export function ScreenPreview({
  theme,
  className,
}: {
  theme: "dark" | "light";
  className?: string;
}) {
  const { page, block, text } = SCREEN_COLORS[theme];
  return (
    <span className={cn("absolute inset-0", page, className)}>
      {[14, 25, 36, 47, 58, 69].map((top) => (
        <i
          key={top}
          className={cn("absolute left-[7%] h-[3px] w-[17%]", text)}
          style={{ top: `${top}%` }}
        />
      ))}
      <i
        className={cn("absolute top-[14%] left-[33%] h-[7%] w-[28%]", text)}
      />
      <i className="absolute top-[12%] right-[7%] h-[10%] w-[16%] rounded-[3px] bg-brand" />
      <i
        className={cn(
          "absolute top-[33%] right-[7%] bottom-0 left-[33%] rounded-t-[5px]",
          block,
        )}
      />
    </span>
  );
}

/** Miniatura das linhas de uma tabela. */
export function RowsPreview({ rows }: { rows: number }) {
  return (
    <span className="absolute inset-0 flex flex-col justify-between bg-page px-2.5 py-2">
      {Array.from({ length: rows }, (_, index) => (
        <span key={index} className="flex items-center gap-2">
          <i
            className={cn(
              "shrink-0 rounded-full bg-brand-light",
              rows > 5 ? "size-1" : "size-2",
            )}
          />
          <i className="h-[3px] w-1/3 bg-ink-soft" />
          <i className="ml-auto h-[3px] w-1/3 bg-line" />
        </span>
      ))}
    </span>
  );
}
