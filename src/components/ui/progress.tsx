import { cn } from "@/lib/utils";

interface ProgressProps {
  /** De 0 a 100. */
  value: number;
  label: string;
  className?: string;
}

function clamp(value: number) {
  return Math.min(100, Math.max(0, value));
}

/** Barra laranja de andamento. */
export function Progress({ value, label, className }: ProgressProps) {
  const percent = clamp(value);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={cn(
        "h-[7px] min-w-0 flex-1 overflow-hidden rounded bg-panel-2",
        className,
      )}
    >
      <div
        className="h-full rounded bg-brand"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

/** Anel de andamento com a porcentagem no meio. */
export function ProgressRing({
  value,
  label,
  size = 54,
}: {
  value: number;
  label: string;
  size?: number;
}) {
  const percent = clamp(value);
  const length = 2 * Math.PI * 42;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={`${label}: ${percent}%`}
      className="shrink-0"
    >
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        strokeWidth="9"
        className="stroke-panel-2"
      />
      {percent > 0 && (
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${(length * percent) / 100} ${length}`}
          transform="rotate(-90 50 50)"
          className="stroke-brand"
        />
      )}
      <text
        x="50"
        y="51"
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-ink text-[23px] font-semibold"
      >
        {percent}%
      </text>
    </svg>
  );
}
