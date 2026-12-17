import type { ProjectFilters, ProjectStatsQuery } from "@/types/project-filters";

export const projectsKeys = {
  all: ["projects"] as const,
  list: (filters: ProjectFilters) => ["projects", "list", filters] as const,
  detail: (projectId: string) => ["projects", "detail", projectId] as const,
  stats: (query: ProjectStatsQuery) => ["projects", "stats", query] as const,
};
