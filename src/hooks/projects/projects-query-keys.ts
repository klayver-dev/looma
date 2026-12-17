import type { ProjectFilters, ProjectStatsQuery } from "@/types/project-filters";

export const projectsKeys = {
  all: ["projects"] as const,
  list: (filters: ProjectFilters) => ["projects", "list", filters] as const,
  detail: (projectId: string) => ["projects", "detail", projectId] as const,
  analysis: (projectId: string, version?: number) =>
    ["projects", "analysis", projectId, { version }] as const,
  versions: (projectId: string) => ["projects", "versions", projectId] as const,
  stats: (query: ProjectStatsQuery) => ["projects", "stats", query] as const,
};
