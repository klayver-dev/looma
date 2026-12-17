"use client";

import { DOT_STYLES, Dot } from "@/components/ui/chip";
import { Help } from "@/components/ui/help";
import { TitledPanel } from "@/components/ui/panel";
import { ProgressRing } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { ProjectAnalysis, StatusFunction, Version } from "@/types/api";
import { formatDate } from "@/utils/dates";
import { DELIVERY_HELP } from "@/utils/help-texts";
import { versionName } from "@/utils/version-labels";

const ALL = "all";
/** Só os status que entram na conta da entrega (PRJ-18). */
const COUNTED: StatusFunction[] = ["done", "in_progress", "todo"];

interface DeliveryPanelProps {
  analysis: ProjectAnalysis;
  versions: readonly Version[];
  version: number | undefined;
  onVersion: (version: number | undefined) => void;
}

/** Entrega do projeto, em uma versão ou em todas. */
export function DeliveryPanel({
  analysis,
  versions,
  version,
  onVersion,
}: DeliveryPanelProps) {
  const { deliveredTasks, totalTasks, deliveredPercent } = analysis;
  // Com todas as versões, a frase fala da mais nova.
  const shown =
    versions.find(({ number }) => number === version) ?? versions[0];
  const groups = analysis.tasksByStatus
    .filter(({ status, count }) => count && COUNTED.includes(status.function))
    .sort(
      (a, b) =>
        COUNTED.indexOf(a.status.function) - COUNTED.indexOf(b.status.function),
    );

  return (
    <TitledPanel
      title={
        <>
          Entrega <Help about="a porcentagem entregue">{DELIVERY_HELP}</Help>
        </>
      }
      action={
        <Select
          aria-label="Versão"
          size="sm"
          className="w-auto max-w-60"
          value={version ? String(version) : ALL}
          options={[
            { value: ALL, label: "Todas as versões" },
            ...versions.map((item) => ({
              value: String(item.number),
              label: versionName(item),
            })),
          ]}
          onChange={(next) => onVersion(next === ALL ? undefined : Number(next))}
        />
      }
    >
      <div className="flex items-center gap-5 max-sm:gap-4">
        <ProgressRing
          value={deliveredPercent}
          label="Entrega do projeto"
          size={104}
        />
        <div className="min-w-0 flex-1">
          <strong className="font-semibold">
            {deliveredTasks} de {totalTasks} tarefas entregues
          </strong>
          {shown && (
            <p className="text-ink-soft">
              {versionName(shown)}{" "}
              {shown.releasedAt
                ? `lançada em ${formatDate(shown.releasedAt)}`
                : "em andamento"}
            </p>
          )}
          <div
            aria-hidden
            className="mt-3.5 mb-2.5 flex h-[9px] gap-[3px] rounded empty:bg-panel-2"
          >
            {groups.map(({ status, count }) => (
              <span
                key={status.id}
                className={cn("rounded", DOT_STYLES[status.color])}
                style={{ flex: count }}
              />
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-soft">
            {groups.map(({ status, count }) => (
              <li key={status.id} className="flex items-center gap-1.5">
                <Dot color={status.color} />
                {status.name}
                <b className="font-semibold text-ink tabular-nums">{count}</b>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </TitledPanel>
  );
}
