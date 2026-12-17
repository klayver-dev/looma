import type { ProjectFilters } from "@/types/project-filters";

export const projectsKeys = {
  all: ["projects"] as const,
  list: (filters: ProjectFilters) => ["projects", "list", filters] as const,
};
