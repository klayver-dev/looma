import { cn } from "@/lib/utils";

export interface BarListItem {
  id: string;
  label: string;
  value: number;
  /** Valor escrito ao lado da barra. */
  text: string;
  /** Detalhe no fim, como a quantidade de tarefas. Some em tela estreita. */
  detail?: string;
}

interface BarListProps {
  items: readonly BarListItem[];
  emptyText?: string;
}

/** Barras deitadas, de uma série só, com o valor escrito em cada uma. */
export function BarList({
  items,
  emptyText = "Nada no período.",
}: BarListProps) {
  if (!items.length) return <p className="text-ink-soft">{emptyText}</p>;
  const highest = Math.max(1, ...items.map(({ value }) => value));
  const detailed = items.some(({ detail }) => detail);

  return (
    <ul className="text-[13px]">
      {items.map(({ id, label, value, text, detail }) => (
        <li
          key={id}
          title={detail && `${label}: ${text} em ${detail}`}
          className={cn(
            "grid items-center gap-2.5 py-1.5",
            detailed
              ? "grid-cols-[104px_minmax(0,1fr)_84px_66px] @max-[600px]:grid-cols-[88px_minmax(0,1fr)_76px]"
              : "grid-cols-[104px_minmax(0,1fr)_24px]",
          )}
        >
          <span className="wrap-anywhere">{label}</span>
          <span
            aria-hidden
            className="block h-3 min-w-[3px] rounded-r bg-brand"
            style={{ width: `${(value / highest) * 100}%` }}
          />
          <b className="text-right font-medium whitespace-nowrap tabular-nums">
            {text}
          </b>
          {detail && (
            <small className="text-right text-xs text-ink-soft tabular-nums @max-[600px]:sr-only">
              {detail}
            </small>
          )}
        </li>
      ))}
    </ul>
  );
}
