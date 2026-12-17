"use client";

import { Input } from "@/components/ui/input";
import { Segmented, type SegmentedOption } from "@/components/ui/segmented";
import type { PeriodState } from "@/hooks/use-period";
import type { PeriodKind } from "@/types/period";

interface PeriodFilterProps {
  period: PeriodState;
  options: readonly SegmentedOption<PeriodKind>[];
}

/** Escolha do período. "Escolher datas" abre os dois campos. */
export function PeriodFilter({ period, options }: PeriodFilterProps) {
  return (
    <>
      <Segmented
        label="Período"
        value={period.kind}
        options={options}
        onChange={period.setKind}
        className="max-w-full flex-wrap"
      />
      {period.kind === "datas" && (
        <>
          <label className="flex items-center gap-2 text-ink-soft">
            De
            <Input
              type="date"
              className="w-auto"
              value={period.from ?? ""}
              max={period.to ?? undefined}
              onChange={({ target }) => period.setDates({ de: target.value })}
            />
          </label>
          <label className="flex items-center gap-2 text-ink-soft">
            até
            <Input
              type="date"
              className="w-auto"
              value={period.to ?? ""}
              min={period.from ?? undefined}
              onChange={({ target }) => period.setDates({ ate: target.value })}
            />
          </label>
        </>
      )}
    </>
  );
}
