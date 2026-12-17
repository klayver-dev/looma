import { apiClient } from "@/services/api/api-client";
import type { Candidate, Member, MemberStats } from "@/types/api";
import type { MemberStatsQuery } from "@/types/member-stats-query";
import type { Page } from "@/types/pagination";

export const teamService = {
  async listMembers(active?: boolean): Promise<Member[]> {
    const { data } = await apiClient.get<Member[]>("/team/members", {
      params: { active },
    });
    return data;
  },

  async listStats(query: MemberStatsQuery): Promise<Page<MemberStats>> {
    const { data } = await apiClient.get<Page<MemberStats>>(
      "/team/members/stats",
      { params: query },
    );
    return data;
  },

  /** Planilha com os filtros atuais e o time todo (VIS-14). */
  async exportStats({
    search,
    condition,
    match,
  }: MemberStatsQuery): Promise<Blob> {
    const { data } = await apiClient.get<Blob>("/team/members/stats/export", {
      params: { search, condition, match },
      responseType: "blob",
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
