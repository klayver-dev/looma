import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import type { ChipColor } from "@/components/ui/chip";
import { Help } from "@/components/ui/help";
import { cn } from "@/lib/utils";

interface MetricStripProps {
  /** De 4 números (Dashboard) ou de 5 (Tempo). */
  columns?: 4 | 5;
  children: ReactNode;
}

/** Faixa com os números do topo de uma tela. */
export function MetricStrip({ columns = 4, children }: MetricStripProps) {
  return (
    <div
      className={cn(
        // A linha de 1px entre os números é o fundo aparecendo no espaço.
        "grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line",
        columns === 4
          ? "lg:grid-cols-4"
          : "lg:grid-cols-5 max-lg:[&>:last-child:nth-child(odd)]:col-span-2",
      )}
    >
      {children}
    </div>
  );
}

interface MetricProps {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  help?: string;
  /** Deixa o número clicável. */
  onClick?: () => void;
}

/** Número do topo, com o rótulo em cima e o detalhe embaixo. */
export function Metric({ label, value, detail, help, onClick }: MetricProps) {
  const content = (
    <>
      <span className="flex items-center gap-1.5 text-[13px] text-ink-soft">
        {label}
        {help && <Help about={label}>{help}</Help>}
      </span>
      <strong className="text-[26px] leading-[1.35] font-semibold tabular-nums">
        {value}
      </strong>
      {detail && <span className="text-xs text-ink-soft">{detail}</span>}
    </>
  );
  const style =
    "flex min-w-0 flex-col items-start bg-panel px-[17px] py-[15px] text-left";

  if (!onClick) return <div className={style}>{content}</div>;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        style,
        "cursor-pointer outline-none hover:bg-panel-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-light",
      )}
    >
      {content}
    </button>
  );
}

const ICON_STYLES: Partial<Record<ChipColor, string>> = {
  orange: "bg-tag-orange-bg text-brand-light",
  blue: "bg-tag-blue-bg text-blue",
  green: "bg-tag-green-bg text-green",
};

interface IconMetricProps {
  label: string;
  value: ReactNode;
  help?: string;
  icon?: LucideIcon;
  color?: "orange" | "blue" | "green";
  /** Desenho no lugar do ícone, como o anel de entrega. */
  visual?: ReactNode;
}

/** Número em cartão, com um ícone redondo ao lado. */
export function IconMetric({
  label,
  value,
  help,
  icon: Icon,
  color = "orange",
  visual,
}: IconMetricProps) {
  return (
    <div className="flex min-w-0 items-center gap-3.5 rounded-[14px] border border-line bg-panel p-4 max-sm:flex-wrap max-sm:gap-2.5 max-sm:p-3">
      {visual ??
        (Icon && (
          <span
            aria-hidden
            className={cn(
              "grid size-11 shrink-0 place-items-center rounded-full",
              ICON_STYLES[color],
            )}
          >
            <Icon className="size-5" />
          </span>
        ))}
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 text-[13px] text-ink-soft">
          {label}
          {help && <Help about={label}>{help}</Help>}
        </span>
        <strong className="block text-[22px] leading-[1.2] font-semibold tabular-nums">
          {value}
        </strong>
      </span>
    </div>
  );
}
