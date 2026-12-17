import { apiClient } from "@/services/api/api-client";
import type { AppNotification, UnseenCount } from "@/types/api";
import type { CursorPage } from "@/types/pagination";

export const notificationsService = {
  async list(cursor: string | null): Promise<CursorPage<AppNotification>> {
    const { data } = await apiClient.get<CursorPage<AppNotification>>(
      "/notifications",
      { params: { cursor: cursor ?? undefined } },
    );
    return data;
  },

  async countUnseen(): Promise<UnseenCount> {
    const { data } = await apiClient.get<UnseenCount>(
      "/notifications/unseen-count",
    );
    return data;
  },

  /** Marca como vistos os avisos criados até este momento. */
  async markSeen(until: string): Promise<UnseenCount> {
    const { data } = await apiClient.post<UnseenCount>("/notifications/seen", {
      until,
    });
    return data;
  },
};
