import { BarList } from "@/components/common/bar-list";
import { ColumnChart } from "@/components/common/column-chart";
import { TitledPanel } from "@/components/ui/panel";
import type { MemberAnalysis } from "@/types/api";
import { formatMonth } from "@/utils/dates";
import { TASK_TYPE_LABELS } from "@/utils/task-labels";
import { plural } from "@/utils/text";

const countBars = (
  groups: readonly { id: string; label: string; count: number }[],
) =>
  groups
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count)
    .map(({ id, label, count }) => ({
      id,
      label,
      value: count,
      text: String(count),
    }));

/** Pontos por mês e tarefas por tipo e por projeto (TEL-52). */
export function MemberCharts({ analysis }: { analysis: MemberAnalysis }) {
  return (
    <div className="grid gap-3.5 @min-[760px]:grid-cols-2 @min-[1080px]:grid-cols-3">
      <TitledPanel title="Pontos por mês">
        <ColumnChart
          label="Pontos por mês"
          columns={analysis.pointsByMonth.map(({ month, points }) => ({
            id: month,
            label: formatMonth(`${month}-01`),
            value: points,
            text: String(points),
            tip: [plural(points, "ponto", "pontos")],
          }))}
        />
      </TitledPanel>
      <TitledPanel title="Tarefas por tipo">
        <BarList
          items={countBars(
            analysis.tasksByType.map(({ type, count }) => ({
              id: type,
              label: TASK_TYPE_LABELS[type],
              count,
            })),
          )}
        />
      </TitledPanel>
      <TitledPanel title="Tarefas por projeto">
        <BarList
          items={countBars(
            analysis.tasksByProject.map(({ project, count }) => ({
              id: project.id,
              label: project.name,
              count,
            })),
          )}
        />
      </TitledPanel>
    </div>
  );
}
