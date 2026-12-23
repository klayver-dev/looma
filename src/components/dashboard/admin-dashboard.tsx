import { AttentionPanel } from "@/components/dashboard/attention-panel";
import {
  DashboardLayout,
  MonthMetrics,
  StatusMetric,
} from "@/components/dashboard/dashboard-layout";
import { ProjectsPanel } from "@/components/dashboard/projects-panel";
import { TeamNowPanel } from "@/components/dashboard/team-now-panel";
import { WeeklyDeliveries } from "@/components/dashboard/weekly-deliveries";
import { useNeedsApproval } from "@/hooks/statuses/use-needs-approval";
import type { AdminDashboard as AdminDashboardData } from "@/types/api";

/** Visão do time todo (TEL-78 e TEL-79). */
export function AdminDashboard({ data }: { data: AdminDashboardData }) {
  const needsApproval = useNeedsApproval();
  return (
    <DashboardLayout
      metrics={
        <>
          <MonthMetrics data={data} />
          {needsApproval ? (
            <StatusMetric
              label="Esperando aprovação"
              value={data.awaitingApproval}
              detail={
                data.awaitingApproval ? "clique para ver" : "nada para aprovar"
              }
              statusFunction="pending_approval"
            />
          ) : (
            <StatusMetric
              label="A fazer"
              value={data.todo}
              detail={data.todo ? "clique para ver" : "nada na fila"}
              statusFunction="todo"
            />
          )}
        </>
      }
    >
      <AttentionPanel items={data.attention} showAssignee />
      <TeamNowPanel team={data.teamNow} />
      <WeeklyDeliveries weeks={data.deliveriesByWeek} />
      <ProjectsPanel projects={data.projects} />
    </DashboardLayout>
  );
}
