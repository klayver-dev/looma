"use client";

import { useRouter } from "next/navigation";

import { AttentionPanel } from "@/components/dashboard/attention-panel";
import {
  DashboardLayout,
  MonthMetrics,
} from "@/components/dashboard/dashboard-layout";
import { NextTasksPanel } from "@/components/dashboard/next-tasks-panel";
import { StreakSummary } from "@/components/dashboard/streak-summary";
import { WeeklyDeliveries } from "@/components/dashboard/weekly-deliveries";
import { Metric } from "@/components/ui/metric";
import { ROUTES } from "@/lib/routes";
import type { DevDashboard as DevDashboardData } from "@/types/api";
import { plural } from "@/utils/text";

/** Só os dados da própria pessoa (TEL-81 e TEL-83). */
export function DevDashboard({ data }: { data: DevDashboardData }) {
  const router = useRouter();

  return (
    <DashboardLayout
      metrics={
        <>
          <MonthMetrics data={data} />
          <Metric
            label="Posição no ranking"
            value={data.rankingPosition ? `${data.rankingPosition}º` : "-"}
            detail={
              data.rankingPosition
                ? `no mês, entre ${plural(data.rankingSize, "pessoa", "pessoas")}`
                : "sem pontos no mês"
            }
            onClick={() => router.push(ROUTES.ranking)}
          />
        </>
      }
    >
      <AttentionPanel items={data.attention} showAssignee={false} />
      <NextTasksPanel
        tasks={data.nextTasks}
        total={data.inProgress + data.todo}
      />
      <WeeklyDeliveries weeks={data.deliveriesByWeek} />
      <StreakSummary streak={data.streak} goal={data.streakGoal} />
    </DashboardLayout>
  );
}
