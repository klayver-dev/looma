import type { Metadata } from "next";

import { PageBody, PageHeader } from "@/components/layout/page-header";
import { CreateProjectButton } from "@/components/projects/create-project-button";
import { ProjectsScreen } from "@/components/projects/projects-screen";

export const metadata: Metadata = { title: "Projetos" };

export default function ProjectsPage() {
  return (
    <>
      <PageHeader title="Projetos">
        <CreateProjectButton />
      </PageHeader>
      <PageBody>
        <ProjectsScreen />
      </PageBody>
    </>
  );
}
