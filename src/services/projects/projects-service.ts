import { apiClient } from "@/services/api/api-client";
import type {
  Project,
  ProjectAnalysis,
  ProjectInput,
  ProjectStats,
  ProjectUpdateInput,
  Version,
  VersionInput,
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

  /** Entrega e pessoas do projeto, em uma versão ou em todas. */
  async getAnalysis(
    projectId: string,
    version?: number,
  ): Promise<ProjectAnalysis> {
    const { data } = await apiClient.get<ProjectAnalysis>(
      `/projects/${projectId}/analysis`,
      { params: { version } },
    );
    return data;
  },

  async listVersions(projectId: string): Promise<Version[]> {
    const { data } = await apiClient.get<Version[]>(
      `/projects/${projectId}/versions`,
    );
    return data;
  },

  async createVersion(
    projectId: string,
    input: VersionInput,
  ): Promise<Version> {
    const { data } = await apiClient.post<Version>(
      `/projects/${projectId}/versions`,
      input,
    );
    return data;
  },

  /** Marca como lançada e guarda a data (PRJ-16). */
  async releaseVersion(projectId: string, version: number): Promise<Version> {
    const { data } = await apiClient.post<Version>(
      `/projects/${projectId}/versions/${version}/release`,
    );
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
