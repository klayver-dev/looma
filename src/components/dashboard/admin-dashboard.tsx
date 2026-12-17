import { AttentionPanel } from "@/components/dashboard/attention-panel";
import {
  DashboardLayout,
  MonthMetrics,
  StatusMetric,
} from "@/components/dashboard/dashboard-layout";
import { ProjectsPanel } from "@/components/dashboard/projects-panel";
import { TeamNowPanel } from "@/components/dashboard/team-now-panel";
import { WeeklyDeliveries } from "@/components/dashboard/weekly-deliveries";
import type { AdminDashboard as AdminDashboardData } from "@/types/api";

/** Visão do time todo (TEL-78 e TEL-79). */
export function AdminDashboard({ data }: { data: AdminDashboardData }) {
  return (
    <DashboardLayout
      metrics={
        <>
          <MonthMetrics data={data} />
          <StatusMetric
            label="Esperando aprovação"
            value={data.awaitingApproval}
            detail={
              data.awaitingApproval ? "clique para ver" : "nada para aprovar"
            }
            statusFunction="pending_approval"
          />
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
