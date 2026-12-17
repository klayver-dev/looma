import { ColumnChart } from "@/components/common/column-chart";
import { TitledPanel } from "@/components/ui/panel";
import type { DashboardCommon } from "@/types/api";
import { formatDayMonth } from "@/utils/dates";
import { plural } from "@/utils/text";

/** Tarefas entregues nas últimas 8 semanas. */
export function WeeklyDeliveries({
  weeks,
}: {
  weeks: DashboardCommon["deliveriesByWeek"];
}) {
  return (
    <TitledPanel title="Entregas por semana">
      <ColumnChart
        label="Entregas por semana"
        columns={weeks.map(({ weekStart, count }, index) => {
          const current = index === weeks.length - 1;
          const day = formatDayMonth(weekStart);
          return {
            id: weekStart,
            label: current ? "Atual" : day,
            value: count,
            text: String(count),
            tip: [
              plural(count, "tarefa", "tarefas"),
              current ? "Esta semana" : `Semana de ${day}`,
            ],
          };
        })}
      />
    </TitledPanel>
  );
}
