import type { Metadata } from "next";

import { DashboardScreen } from "@/components/dashboard/dashboard-screen";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { CreateTaskButton } from "@/components/tasks/create-task-button";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard">
        <CreateTaskButton />
      </PageHeader>
      <PageBody>
        <DashboardScreen />
      </PageBody>
    </>
  );
}
