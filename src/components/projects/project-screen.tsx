"use client";

import { GitBranchIcon, ListChecksIcon } from "lucide-react";
import Link from "next/link";

import { LoadError } from "@/components/common/load-error";
import { PageBody, PageHeader } from "@/components/layout/page-header";
import { DeliveryPanel } from "@/components/projects/delivery-panel";
import { ProjectPeople } from "@/components/projects/project-people";
import { ProjectSummary } from "@/components/projects/project-summary";
import { ProjectTasks } from "@/components/projects/project-tasks";
import { VersionTimeline } from "@/components/projects/version-timeline";
import { CreateTaskButton } from "@/components/tasks/create-task-button";
import { Segmented } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { useProjectView } from "@/hooks/projects/use-project-view";
import {
  useProject,
  useProjectAnalysis,
  useVersions,
} from "@/hooks/projects/use-projects-queries";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/routes";

const TABS = [
  { value: "tarefas", label: "Tarefas", icon: ListChecksIcon },
  { value: "versoes", label: "Versões", icon: GitBranchIcon },
] as const;

/** Página do projeto. Só o admin vê (TEL-44 e TEL-47). */
export function ProjectScreen({ projectId }: { projectId: string }) {
  const { data, error, refetch } = useProject(projectId);
  const { version, tab, setTab } = useProjectView();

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
      >
        {data?.status === "active" && (
          <CreateTaskButton projectId={projectId} />
        )}
      </PageHeader>
      <PageBody>
        {error && !data ? (
          <LoadError error={error} onRetry={() => void refetch()} />
        ) : !data ? (
          <div role="status" aria-label="Carregando o projeto">
            <Skeleton className="mb-[18px] h-[68px]" />
            <Skeleton className="h-[200px]" />
          </div>
        ) : (
          <>
            <ProjectSummary project={data} />
            <ProjectAnalysisPanels projectId={projectId} />
            <Segmented
              label="O que ver do projeto"
              value={tab}
              options={TABS}
              onChange={setTab}
              className="mb-4"
            />
            {tab === "versoes" ? (
              <VersionTimeline project={data} />
            ) : (
              <ProjectTasks projectId={projectId} version={version} />
            )}
          </>
        )}
      </PageBody>
    </>
  );
}

/** Entrega e pessoas, lado a lado. */
function ProjectAnalysisPanels({ projectId }: { projectId: string }) {
  const { version, personId, setVersion, setPerson } = useProjectView();
  const { data, error, refetch, isPlaceholderData } = useProjectAnalysis(
    projectId,
    version,
  );
  const { data: versions } = useVersions(projectId);

  if (error && !data)
    return (
      <div className="mb-5">
        <LoadError error={error} onRetry={() => void refetch()} />
      </div>
    );
  if (!data || !versions) return <Skeleton className="mb-5 h-[200px]" />;

  return (
    <div
      aria-busy={isPlaceholderData}
      className={cn(
        "mb-5 grid gap-3.5 @min-[900px]:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]",
        isPlaceholderData && "opacity-50",
      )}
    >
      <DeliveryPanel
        analysis={data}
        versions={versions}
        version={version}
        onVersion={setVersion}
      />
      <ProjectPeople
        people={data.people}
        selectedId={personId}
        onSelect={setPerson}
      />
    </div>
  );
}
