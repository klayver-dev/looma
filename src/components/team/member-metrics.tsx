import { Metric, MetricStrip } from "@/components/ui/metric";
import type { MemberAnalysis } from "@/types/api";
import { formatDuration } from "@/utils/duration";
import { AVERAGE_TIME_HELP, TIME_PER_POINT_HELP } from "@/utils/help-texts";
import { plural } from "@/utils/text";

const duration = (seconds: number | null) =>
  seconds === null ? "-" : formatDuration(seconds);

const versusTeam = (seconds: number | null) =>
  seconds === null ? undefined : `Time: ${formatDuration(seconds)}`;

interface MemberMetricsProps {
  analysis: MemberAnalysis;
  /** Pontos do time todo no mesmo período. */
  teamPoints: number | undefined;
}

/** Números da pessoa, com a média do time ao lado do tempo (TEL-52). */
export function MemberMetrics({ analysis, teamPoints }: MemberMetricsProps) {
  const { completedTasks, pendingTasks } = analysis;
  return (
    <MetricStrip columns={5}>
      <Metric
        label="Tarefas feitas"
        value={completedTasks}
        detail={`${plural(pendingTasks, "pendente", "pendentes")} agora`}
      />
      <Metric
        label="Pontos"
        value={analysis.points}
        detail={teamPoints !== undefined && `de ${teamPoints} do time`}
      />
      <Metric
        label="Tempo médio por tarefa"
        help={AVERAGE_TIME_HELP}
        value={duration(analysis.averageSeconds)}
        detail={versusTeam(analysis.teamAverageSeconds)}
      />
      <Metric
        label="Tempo por ponto"
        help={TIME_PER_POINT_HELP}
        value={duration(analysis.secondsPerPoint)}
        detail={versusTeam(analysis.teamSecondsPerPoint)}
      />
      <Metric
        label="Bugs resolvidos"
        value={analysis.bugsSolved}
        detail={`de ${plural(completedTasks, "tarefa", "tarefas")}`}
      />
    </MetricStrip>
  );
}
