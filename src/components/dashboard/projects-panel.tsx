"use client";

import { useRouter } from "next/navigation";

import { ProjectLogo } from "@/components/common/project-logo";
import { Help } from "@/components/ui/help";
import { ListItem } from "@/components/ui/list-item";
import { TitledPanel } from "@/components/ui/panel";
import { Progress } from "@/components/ui/progress";
import { ROUTES } from "@/lib/routes";
import type { AdminDashboard } from "@/types/api";
import { DELIVERY_HELP } from "@/utils/help-texts";
import { plural } from "@/utils/text";

const SHOWN = 5;

/** Projetos de cliente com mais tarefas pendentes. */
export function ProjectsPanel({
  projects,
}: {
  projects: AdminDashboard["projects"];
}) {
  const router = useRouter();
  const busiest = [...projects]
    .sort((a, b) => b.pendingTasks - a.pendingTasks)
    .slice(0, SHOWN);

  return (
    <TitledPanel
      title={
        <>
          Projetos <Help about="a porcentagem entregue">{DELIVERY_HELP}</Help>
        </>
      }
    >
      {!busiest.length && (
        <p className="text-ink-soft">Nenhum projeto ainda.</p>
      )}
      {busiest.map(({ project, deliveredPercent, pendingTasks }) => (
        <ListItem
          key={project.id}
          leading={<ProjectLogo project={project} />}
          title={project.name}
          detail={
            <>
              <Progress
                value={deliveredPercent}
                label={`Entregue em ${project.name}`}
                className="mt-[7px] mb-[5px]"
              />
              {plural(pendingTasks, "pendente", "pendentes")}
            </>
          }
          trailing={
            <b className="font-semibold tabular-nums">{deliveredPercent}%</b>
          }
          onClick={() => router.push(ROUTES.project(project.id))}
        />
      ))}
    </TitledPanel>
  );
}
