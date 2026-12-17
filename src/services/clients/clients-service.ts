import { apiClient } from "@/services/api/api-client";
import type { Client } from "@/types/api";
import type { Page } from "@/types/pagination";

export const clientsService = {
  async list(): Promise<Page<Client>> {
    const { data } = await apiClient.get<Page<Client>>("/clients", {
      params: { pageSize: 100 },
    });
    return data;
  },
};
