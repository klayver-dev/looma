import { ProjectLogo } from "@/components/common/project-logo";
import { EditProjectButton } from "@/components/projects/edit-project-button";
import { Chip, Tag } from "@/components/ui/chip";
import type { Project } from "@/types/api";

/** Logo, nome, cliente e descrição do projeto. */
export function ProjectSummary({ project }: { project: Project }) {
  const { name, personal, client, description, status } = project;
  return (
    <div className="mb-[18px] flex flex-wrap items-center gap-x-4 gap-y-3">
      <ProjectLogo project={project} size="xl" />
      <div className="min-w-[200px] flex-1 wrap-anywhere">
        <h2 className="flex flex-wrap items-center gap-2 text-lg font-semibold">
          {name}
          {personal && <Tag>Pessoal</Tag>}
          {status === "archived" && <Chip color="gray">Arquivado</Chip>}
        </h2>
        <p className="text-ink-soft">
          {[
            personal ? "Só você vê. Não conta pontos." : client?.name,
            description,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
      <EditProjectButton project={project} />
    </div>
  );
}
