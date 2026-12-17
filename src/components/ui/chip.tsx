import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const CHIP_STYLES = {
  gray: "border-tag-gray-border bg-tag-gray-bg text-tag-gray-text",
  blue: "border-tag-blue-border bg-tag-blue-bg text-tag-blue-text",
  cyan: "border-tag-cyan-border bg-tag-cyan-bg text-tag-cyan-text",
  green: "border-tag-green-border bg-tag-green-bg text-tag-green-text",
  yellow: "border-tag-yellow-border bg-tag-yellow-bg text-tag-yellow-text",
  orange: "border-tag-orange-border bg-tag-orange-bg text-tag-orange-text",
  red: "border-tag-red-border bg-tag-red-bg text-tag-red-text",
  pink: "border-tag-pink-border bg-tag-pink-bg text-tag-pink-text",
  purple: "border-tag-purple-border bg-tag-purple-bg text-tag-purple-text",
  brown: "border-tag-brown-border bg-tag-brown-bg text-tag-brown-text",
};

/** Cor cheia de cada opção, para bolinhas e barras. */
export const DOT_STYLES = {
  gray: "bg-gray",
  blue: "bg-blue",
  cyan: "bg-cyan",
  green: "bg-green",
  yellow: "bg-yellow",
  orange: "bg-brand-light",
  red: "bg-red",
  pink: "bg-pink",
  purple: "bg-purple",
  brown: "bg-brown",
};

export type ChipColor = keyof typeof CHIP_STYLES;

/** Bolinha colorida, como a dos status. */
export function Dot({
  color,
  className,
}: {
  color: ChipColor;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-[9px] shrink-0 rounded-full",
        DOT_STYLES[color],
        className,
      )}
    />
  );
}

interface ChipProps {
  color: ChipColor;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}

/** Etiqueta colorida. */
export function Chip({ color, dot = false, className, children }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-[7px] border px-[9px] py-px text-[13px] leading-5 whitespace-nowrap",
        CHIP_STYLES[color],
        className,
      )}
    >
      {dot && <Dot color={color} className="size-[7px]" />}
      {children}
    </span>
  );
}

/** Marca discreta ao lado de um nome, como Pessoal e Em breve. */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block shrink-0 rounded-md border border-line px-1.5 text-xs leading-[18px] font-normal whitespace-nowrap text-ink-soft">
      {children}
    </span>
  );
}
