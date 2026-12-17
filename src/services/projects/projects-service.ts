import { apiClient } from "@/services/api/api-client";
import type { Project, ProjectStats } from "@/types/api";
import type { Page } from "@/types/pagination";
import type { ProjectFilters, ProjectStatsQuery } from "@/types/project-filters";

export const projectsService = {
  async list(filters: ProjectFilters): Promise<Page<Project>> {
    const { data } = await apiClient.get<Page<Project>>("/projects", {
      params: { ...filters, pageSize: 100 },
    });
    return data;
  },

  /** Andamento de cada projeto ativo. */
  async listStats(query: ProjectStatsQuery): Promise<Page<ProjectStats>> {
    const { data } = await apiClient.get<Page<ProjectStats>>(
      "/projects/stats",
      { params: query },
    );
    return data;
  },
};
