import { apiClient } from "@/services/api/api-client";
import type { AdminDashboard, DevDashboard } from "@/types/api";

export const dashboardService = {
  /** O admin recebe o time todo, e o dev só os dados dele (TEL-81). */
  async get(): Promise<AdminDashboard | DevDashboard> {
    const { data } = await apiClient.get<AdminDashboard | DevDashboard>(
      "/dashboard",
    );
    return data;
  },
};
