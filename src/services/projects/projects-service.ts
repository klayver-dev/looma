import { apiClient } from "@/services/api/api-client";
import type {
  Project,
  ProjectInput,
  ProjectStats,
  ProjectUpdateInput,
} from "@/types/api";
import type { Page } from "@/types/pagination";
import type { ProjectFilters, ProjectStatsQuery } from "@/types/project-filters";

export const projectsService = {
  async list(filters: ProjectFilters): Promise<Page<Project>> {
    const { data } = await apiClient.get<Page<Project>>("/projects", {
      params: { ...filters, pageSize: 100 },
    });
    return data;
  },

  async get(projectId: string): Promise<Project> {
    const { data } = await apiClient.get<Project>(`/projects/${projectId}`);
    return data;
  },

  async create(input: ProjectInput): Promise<Project> {
    const { data } = await apiClient.post<Project>("/projects", input);
    return data;
  },

  async update(projectId: string, input: ProjectUpdateInput): Promise<Project> {
    const { data } = await apiClient.patch<Project>(
      `/projects/${projectId}`,
      input,
    );
    return data;
  },

  async saveLogo(projectId: string, file: File): Promise<Project> {
    const form = new FormData();
    form.append("file", file);
    const { data } = await apiClient.put<Project>(
      `/projects/${projectId}/logo`,
      form,
    );
    return data;
  },

  async removeLogo(projectId: string): Promise<void> {
    await apiClient.delete(`/projects/${projectId}/logo`);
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
