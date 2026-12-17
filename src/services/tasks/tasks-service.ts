import { apiClient } from "@/services/api/api-client";
import type { StatusCount } from "@/types/api";
import type { TaskFilters } from "@/types/task-filters";

export const tasksService = {
  async counts(filters: TaskFilters): Promise<StatusCount[]> {
    const { data } = await apiClient.get<StatusCount[]>("/tasks/counts", {
      params: filters,
    });
    return data;
  },
};
