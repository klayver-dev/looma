import type { Metadata } from "next";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import { CreateTaskButton } from "@/components/tasks/create-task-button";
import { EmptyState } from "@/components/ui/panel";

export const metadata: Metadata = { title: "Tarefas" };

export default function TasksPage() {
  return (
    <>
      <PageHeader title="Tarefas">
        <CreateTaskButton />
      </PageHeader>
      <PageBody>
        <EmptyState>Esta tela está a caminho.</EmptyState>
      </PageBody>
    </>
  );
}
