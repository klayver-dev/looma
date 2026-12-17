import { apiClient } from "@/services/api/api-client";
import type { Candidate, Member } from "@/types/api";
import type { Page } from "@/types/pagination";

export const teamService = {
  async listMembers(active?: boolean): Promise<Member[]> {
    const { data } = await apiClient.get<Member[]>("/team/members", {
      params: { active },
    });
    return data;
  },

  async listCandidates(search = ""): Promise<Page<Candidate>> {
    const { data } = await apiClient.get<Page<Candidate>>("/team/candidates", {
      params: { search: search || undefined, pageSize: 100 },
    });
    return data;
  },
};
