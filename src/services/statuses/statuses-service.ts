import { apiClient } from "@/services/api/api-client";
import type { Status, StatusInput, StatusUpdateInput } from "@/types/api";

export const statusesService = {
  async list(): Promise<Status[]> {
    const { data } = await apiClient.get<Status[]>("/statuses");
    return data;
  },

  async create(input: StatusInput): Promise<Status> {
    const { data } = await apiClient.post<Status>("/statuses", input);
    return data;
  },

  async update(statusId: string, input: StatusUpdateInput): Promise<Status> {
    const { data } = await apiClient.patch<Status>(
      `/statuses/${statusId}`,
      input,
    );
    return data;
  },

  /** As tarefas voltam para o status com que este contava (FLX-18). */
  async remove(statusId: string): Promise<void> {
    await apiClient.delete(`/statuses/${statusId}`);
  },
};
