"use client";

import { useRouter } from "next/navigation";

import { ProjectLogo } from "@/components/common/project-logo";
import { SuggestSearch } from "@/components/common/suggest-search";
import { useProjects } from "@/hooks/projects/use-projects-queries";
import { useDebouncedText } from "@/hooks/use-debounced-text";
import { ROUTES } from "@/lib/routes";
import { plural } from "@/utils/text";

const MAX_SUGGESTIONS = 6;

interface ProjectSearchProps {
  value: string;
  onChange: (value: string) => void;
}

/** Busca de projeto. A lista filtra, e as sugestões abrem o projeto. */
export function ProjectSearch({ value, onChange }: ProjectSearchProps) {
  const router = useRouter();
  const [text, setText] = useDebouncedText(value, onChange);
  const search = value.trim();
  const { data } = useProjects({ search, status: "active" }, search !== "");
  const total = data?.pagination.totalItems ?? 0;

  return (
    <SuggestSearch
      label="Buscar projeto"
      placeholder="Buscar projeto"
      className="flex-[1_1_220px]"
      value={text}
      onChange={setText}
      suggestions={
        search
          ? data?.items.slice(0, MAX_SUGGESTIONS).map((project) => ({
              id: project.id,
              title: project.name,
              detail: project.client?.name ?? "Pessoal",
              leading: <ProjectLogo project={project} />,
            }))
          : undefined
      }
      summary={
        total
          ? plural(total, "projeto", "projetos")
          : "Nenhum projeto encontrado."
      }
      onPick={(id) => router.push(ROUTES.project(id))}
    />
  );
}
