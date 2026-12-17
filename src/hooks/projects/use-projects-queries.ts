"use client";

import { useQuery } from "@tanstack/react-query";

import { projectsKeys } from "@/hooks/projects/projects-query-keys";
import { projectsService } from "@/services/projects/projects-service";
import type { ProjectFilters } from "@/types/project-filters";

/** Projetos que a pessoa pode ver, para listas de escolha. */
export function useProjects(filters: ProjectFilters = {}) {
  return useQuery({
    queryKey: projectsKeys.list(filters),
    queryFn: () => projectsService.list(filters),
    staleTime: 60_000,
  });
}
