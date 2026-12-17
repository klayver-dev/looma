import { apiClient } from "@/services/api/api-client";
import type { Layer } from "@/types/api";

export const layersService = {
  async list(): Promise<Layer[]> {
    const { data } = await apiClient.get<Layer[]>("/layers");
    return data;
  },
};
