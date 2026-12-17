import { apiClient } from "@/services/api/api-client";
import type { Me, MyInvitation } from "@/types/api";

/** Convites que a pessoa logada recebeu. */
export const invitationService = {
  async listMine(): Promise<MyInvitation[]> {
    const { data } = await apiClient.get<MyInvitation[]>("/me/invitations");
    return data;
  },

  async accept(id: string): Promise<Me> {
    const { data } = await apiClient.post<Me>(`/me/invitations/${id}/accept`);
    return data;
  },

  async decline(id: string): Promise<void> {
    await apiClient.post(`/me/invitations/${id}/decline`);
  },
};
