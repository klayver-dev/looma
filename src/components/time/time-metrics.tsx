import { Metric, MetricStrip } from "@/components/ui/metric";
import type { TaskTime, TimeSummary } from "@/types/api";
import { formatDuration } from "@/utils/duration";
import {
  AVERAGE_TIME_HELP,
  RUNNING_HELP,
  TIME_PER_POINT_HELP,
} from "@/utils/help-texts";
import { plural } from "@/utils/text";

const duration = (seconds: number | null) =>
  seconds === null ? "-" : formatDuration(seconds);

const extreme = (time: TaskTime | undefined) => ({
  value: duration(time?.seconds ?? null),
  detail: time && `#${time.task.number}`,
});

/** Números do topo. As médias da semana e do mês ficam juntas (TEL-20). */
export function TimeMetrics({ summary }: { summary: TimeSummary }) {
  const { running } = summary;
  return (
    <MetricStrip columns={5}>
      <Metric
        label="Tempo médio por tarefa"
        help={AVERAGE_TIME_HELP}
        value={duration(summary.averageSeconds)}
        detail={
          <>
            {plural(
              summary.completedTasks,
              "tarefa concluída",
              "tarefas concluídas",
            )}
            <span className="block">
              Semana: {duration(summary.weekAverageSeconds)} · Mês:{" "}
              {duration(summary.monthAverageSeconds)}
            </span>
          </>
        }
      />
      <Metric
        label="Tempo por ponto"
        help={TIME_PER_POINT_HELP}
        value={duration(summary.secondsPerPoint)}
        detail="média do período"
      />
      <Metric
        label="Contando agora"
        help={RUNNING_HELP}
        value={running.length}
        detail={
          running.length
            ? `a maior está em ${formatDuration(running[0].seconds)}`
            : "nenhuma tarefa iniciada"
        }
      />
      <Metric label="Mais demorada" {...extreme(summary.slowest[0])} />
      <Metric label="Mais rápida" {...extreme(summary.fastest[0])} />
    </MetricStrip>
  );
}
