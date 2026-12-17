import { BarList } from "@/components/common/bar-list";
import { Help } from "@/components/ui/help";
import { TitledPanel } from "@/components/ui/panel";
import type { TimeSummary } from "@/types/api";
import { formatDuration } from "@/utils/duration";
import { AVERAGE_TIME_HELP } from "@/utils/help-texts";
import { plural } from "@/utils/text";

type Group = TimeSummary["byPoints"][number];

const POINTS_TIME_HELP =
  "Mostra quanto demora, na prática, uma tarefa de cada tamanho. Se um SP menor demora mais que um maior, o tamanho pode estar sendo mal escolhido.";

const slowestFirst = (groups: readonly Group[]) =>
  [...groups].sort((a, b) => b.averageSeconds - a.averageSeconds);

/** Tempo médio por pessoa, SP, tipo e projeto (TEL-58). */
export function TimeAverages({ summary }: { summary: TimeSummary }) {
  return (
    <div className="mt-3.5 grid gap-3.5 @min-[760px]:grid-cols-2">
      {/* O dev não é comparado com o time (TEL-61). */}
      {summary.byPerson && (
        <AveragePanel
          title="Tempo médio por pessoa"
          help={AVERAGE_TIME_HELP}
          groups={slowestFirst(summary.byPerson)}
        />
      )}
      <AveragePanel
        title="Tempo médio por SP"
        help={POINTS_TIME_HELP}
        groups={summary.byPoints}
      />
      <AveragePanel
        title="Tempo médio por tipo"
        groups={slowestFirst(summary.byType)}
      />
      <AveragePanel
        title="Tempo médio por projeto"
        groups={slowestFirst(summary.byProject)}
      />
    </div>
  );
}

interface AveragePanelProps {
  title: string;
  help?: string;
  groups: readonly Group[];
}

function AveragePanel({ title, help, groups }: AveragePanelProps) {
  return (
    <TitledPanel
      title={
        <>
          {title} {help && <Help about={title}>{help}</Help>}
        </>
      }
    >
      <BarList
        items={groups.map(({ id, label, averageSeconds, completedTasks }) => ({
          id,
          label,
          value: averageSeconds,
          text: formatDuration(averageSeconds),
          detail: plural(completedTasks, "tarefa", "tarefas"),
        }))}
      />
    </TitledPanel>
  );
}
