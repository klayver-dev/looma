import type { Metadata } from "next";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/panel";

export const metadata: Metadata = { title: "Projetos" };

export default function ProjectsPage() {
  return (
    <>
      <PageHeader title="Projetos" />
      <PageBody>
        <EmptyState>Esta tela está a caminho.</EmptyState>
      </PageBody>
    </>
  );
}
