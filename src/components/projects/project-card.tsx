import Link from "next/link";

import { AvatarStack } from "@/components/common/avatar-stack";
import { ProjectLogo } from "@/components/common/project-logo";
import { VersionChip } from "@/components/projects/version-chip";
import { Tag } from "@/components/ui/chip";
import { Progress } from "@/components/ui/progress";
import { ROUTES } from "@/lib/routes";
import type { ProjectStats } from "@/types/api";
import { plural } from "@/utils/text";

/** Cartão do projeto, com a entrega da versão atual (TEL-43). */
export function ProjectCard({ stats }: { stats: ProjectStats }) {
  const { project, deliveredTasks, totalTasks, pendingTasks } = stats;

  return (
    <Link
      href={ROUTES.project(project.id)}
      className="flex min-w-0 flex-col gap-3 rounded-2xl border border-line bg-panel p-[18px] outline-none hover:border-ink-soft focus-visible:outline-2 focus-visible:outline-brand-light"
    >
      <span className="flex min-w-0 items-center gap-3">
        <ProjectLogo project={project} size="lg" />
        <span className="min-w-0 wrap-anywhere">
          {project.personal ? (
            <Tag>Pessoal</Tag>
          ) : (
            <span className="block text-[13px] text-ink-soft">
              {project.client?.name}
            </span>
          )}
          <strong className="block text-base font-semibold">
            {project.name}
          </strong>
        </span>
      </span>
      <span className="line-clamp-2 min-h-[42px] wrap-anywhere text-ink-soft">
        {project.description ?? "Sem descrição."}
      </span>
      <span className="flex flex-wrap items-center gap-2">
        <VersionChip released={stats.versionReleased} />
        <Tag>v{stats.version}</Tag>
      </span>
      <span className="mt-auto flex items-center justify-between gap-2 tabular-nums">
        <span className="text-ink-soft">
          {deliveredTasks} de {totalTasks} entregues
        </span>
        <b className="font-semibold">{stats.deliveredPercent}%</b>
      </span>
      <Progress
        value={stats.deliveredPercent}
        label={`Entregue em ${project.name}`}
        className="flex-none"
      />
      <span className="flex items-center justify-between gap-2">
        <AvatarStack people={stats.people} />
        <span className="text-ink-soft tabular-nums">
          {plural(pendingTasks, "pendente", "pendentes")}
        </span>
      </span>
    </Link>
  );
}
