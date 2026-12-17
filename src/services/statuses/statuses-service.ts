import { apiClient } from "@/services/api/api-client";
import type { Status } from "@/types/api";

export const statusesService = {
  async list(): Promise<Status[]> {
    const { data } = await apiClient.get<Status[]>("/statuses");
    return data;
  },
};
