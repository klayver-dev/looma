import type { Metadata } from "next";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import { CreateTaskButton } from "@/components/tasks/create-task-button";
import { TasksScreen } from "@/components/tasks/tasks-screen";

export const metadata: Metadata = { title: "Tarefas" };

export default function TasksPage() {
  return (
    <>
      <PageHeader title="Tarefas">
        <CreateTaskButton />
      </PageHeader>
      <PageBody>
        <TasksScreen />
      </PageBody>
    </>
  );
}
