import { apiClient } from "@/services/api/api-client";
import type { Project } from "@/types/api";
import type { Page } from "@/types/pagination";
import type { ProjectFilters } from "@/types/project-filters";

export const projectsService = {
  async list(filters: ProjectFilters): Promise<Page<Project>> {
    const { data } = await apiClient.get<Page<Project>>("/projects", {
      params: { ...filters, pageSize: 100 },
    });
    return data;
  },
};
