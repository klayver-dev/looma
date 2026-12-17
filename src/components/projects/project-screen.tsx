"use client";

import Link from "next/link";

import { LoadError } from "@/components/common/load-error";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { ProjectSummary } from "@/components/projects/project-summary";
import { Skeleton } from "@/components/ui/skeleton";
import { useProject } from "@/hooks/projects/use-projects-queries";
import { ROUTES } from "@/lib/routes";

/** Página do projeto. Só o admin vê (TEL-44 e TEL-47). */
export function ProjectScreen({ projectId }: { projectId: string }) {
  const { data, error, refetch } = useProject(projectId);

  return (
    <>
      <PageHeader
        title={
          <>
            <Link
              href={ROUTES.projects}
              className="rounded-sm font-normal text-ink-soft outline-none hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-light"
            >
              Projetos
            </Link>
            <span className="font-normal text-ink-soft"> / </span>
            {data?.name ?? "Projeto"}
          </>
        }
      />
      <PageBody>
        {error && !data ? (
          <LoadError error={error} onRetry={() => void refetch()} />
        ) : !data ? (
          <Skeleton className="h-[68px]" />
        ) : (
          <ProjectSummary project={data} />
        )}
      </PageBody>
    </>
  );
}
