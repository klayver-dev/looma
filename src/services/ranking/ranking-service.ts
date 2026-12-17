import { apiClient } from "@/services/api/api-client";
import type { Ranking } from "@/types/api";
import type { DayRange } from "@/types/period";

export const rankingService = {
  async get({ from, to }: DayRange): Promise<Ranking> {
    const { data } = await apiClient.get<Ranking>("/ranking", {
      params: { from: from ?? undefined, to },
    });
    return data;
  },
};
