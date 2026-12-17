import type { Metadata } from "next";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import { CreateTaskButton } from "@/components/tasks/create-task-button";
import { EmptyState } from "@/components/ui/panel";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard">
        <CreateTaskButton />
      </PageHeader>
      <PageBody>
        <EmptyState>Esta tela está a caminho.</EmptyState>
      </PageBody>
    </>
  );
}
