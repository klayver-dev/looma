import type { Metadata } from "next";

import { ProjectScreen } from "@/components/projects/project-screen";

export const metadata: Metadata = { title: "Projeto" };

export default async function ProjectPage({
  params,
}: PageProps<"/projetos/[projectId]">) {
  const { projectId } = await params;
  // Outro projeto monta a tela de novo.
  return <ProjectScreen key={projectId} projectId={projectId} />;
}
