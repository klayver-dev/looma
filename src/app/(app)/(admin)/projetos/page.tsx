import type { Metadata } from "next";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import { ProjectsScreen } from "@/components/projects/projects-screen";

export const metadata: Metadata = { title: "Projetos" };

export default function ProjectsPage() {
  return (
    <>
      <PageHeader title="Projetos" />
      <PageBody>
        <ProjectsScreen />
      </PageBody>
    </>
  );
}
