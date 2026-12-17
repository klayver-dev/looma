"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { projectsKeys } from "@/hooks/projects/projects-query-keys";
import { projectsService } from "@/services/projects/projects-service";
import type { ProjectFilters, ProjectStatsQuery } from "@/types/project-filters";

/** Projetos que a pessoa pode ver, para listas de escolha. */
export function useProjects(filters: ProjectFilters = {}, enabled = true) {
  return useQuery({
    enabled,
    queryKey: projectsKeys.list(filters),
    queryFn: () => projectsService.list(filters),
    staleTime: 60_000,
  });
}

/** Andamento de cada projeto (TEL-43). Só o admin pode ver. */
export function useProjectStats(query: ProjectStatsQuery) {
  return useQuery({
    queryKey: projectsKeys.stats(query),
    queryFn: () => projectsService.listStats(query),
    placeholderData: keepPreviousData,
  });
}

export function useProject(projectId: string) {
  return useQuery({
    queryKey: projectsKeys.detail(projectId),
    queryFn: () => projectsService.get(projectId),
  });
}
