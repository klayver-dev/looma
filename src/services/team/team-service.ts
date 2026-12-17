import { apiClient } from "@/services/api/api-client";
import type {
  Candidate,
  Invitation,
  Level,
  Member,
  MemberAnalysis,
  MemberRemovalInput,
  MemberRemovalPreview,
  MemberStats,
} from "@/types/api";
import type { MemberStatsQuery } from "@/types/member-stats-query";
import type { Page } from "@/types/pagination";
import type { DayRange } from "@/types/period";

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

  async getAnalysis(
    personId: string,
    { from, to }: DayRange,
  ): Promise<MemberAnalysis> {
    const { data } = await apiClient.get<MemberAnalysis>(
      `/team/members/${personId}/analysis`,
      { params: { from: from ?? undefined, to } },
    );
    return data;
  },

  async changeLevel(personId: string, level: Level): Promise<Member> {
    const { data } = await apiClient.patch<Member>(
      `/team/members/${personId}`,
      { level },
    );
    return data;
  },

  /** Tarefas que precisam de outro responsável quando a pessoa sai. */
  async getRemoval(personId: string): Promise<MemberRemovalPreview> {
    const { data } = await apiClient.get<MemberRemovalPreview>(
      `/team/members/${personId}/removal`,
    );
    return data;
  },

  /** Tira do time e passa as tarefas pendentes adiante (PES-19). */
  async removeMember(
    personId: string,
    input: MemberRemovalInput,
  ): Promise<void> {
    await apiClient.post(`/team/members/${personId}/removal`, input);
  },

  /** Convida pelo e-mail quem já se cadastrou (ACE-04). */
  async invite(email: string): Promise<Invitation> {
    const { data } = await apiClient.post<Invitation>("/team/invitations", {
      email,
    });
    return data;
  },

  async cancelInvitation(invitationId: string): Promise<void> {
    await apiClient.delete(`/team/invitations/${invitationId}`);
  },

  /** Apaga a conta de quem nunca esteve em um time (ACE-18 e ACE-19). */
  async removeCandidate(personId: string): Promise<void> {
    await apiClient.delete(`/team/candidates/${personId}`);
  },
};
