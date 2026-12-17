import { cn } from "@/lib/utils";

export interface ChartColumn {
  id: string;
  /** Nome embaixo da barra. */
  label: string;
  value: number;
  /** Número em cima da barra. */
  text: string;
  /** Linhas da dica, que também são lidas pelo leitor de tela. */
  tip: readonly string[];
}

interface ColumnChartProps {
  label: string;
  columns: readonly ChartColumn[];
}

/** Barras em pé, de uma série só. A dica aparece no mouse, no toque e no foco. */
export function ColumnChart({ label, columns }: ColumnChartProps) {
  const highest = Math.max(1, ...columns.map(({ value }) => value));

  return (
    <div
      role="group"
      aria-label={label}
      className="mt-[18px] mb-6 flex h-[168px] gap-2.5 border-b border-line @max-[520px]:gap-1"
    >
      {columns.map((column, index) => (
        <div
          key={column.id}
          tabIndex={0}
          role="img"
          aria-label={[column.label, ...column.tip].join(", ")}
          className="group relative flex min-w-0 flex-1 flex-col items-center justify-end rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-brand-light"
        >
          <span
            className={cn(
              "pointer-events-none absolute bottom-[60%] z-2 rounded-lg bg-ink px-2.5 py-1.5 text-center text-xs leading-[1.35] whitespace-nowrap text-page opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
              // Nas pontas, a dica não pode sair do bloco.
              index === 0 && "left-0",
              index === columns.length - 1 && "right-0",
            )}
          >
            {column.tip.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </span>
          <b className="mb-1 text-xs font-medium whitespace-nowrap tabular-nums">
            {column.text}
          </b>
          <span
            className="w-[min(24px,70%)] shrink-0 rounded-t bg-brand group-hover:bg-brand-light group-focus-visible:bg-brand-light"
            style={{
              height: `calc((100% - 24px) * ${column.value / highest})`,
            }}
          />
          <span className="absolute top-full mt-1 text-xs whitespace-nowrap text-ink-soft">
            {column.label}
          </span>
        </div>
      ))}
    </div>
  );
}
