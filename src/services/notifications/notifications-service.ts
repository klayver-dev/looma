import { apiClient } from "@/services/api/api-client";
import type { UnseenCount } from "@/types/api";

export const notificationsService = {
  async countUnseen(): Promise<UnseenCount> {
    const { data } = await apiClient.get<UnseenCount>(
      "/notifications/unseen-count",
    );
    return data;
  },
};
