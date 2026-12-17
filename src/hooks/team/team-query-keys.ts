import type { MemberStatsQuery } from "@/types/member-stats-query";
import type { DayRange } from "@/types/period";

export const teamKeys = {
  all: ["team"] as const,
  stats: (query: MemberStatsQuery) => ["team", "stats", query] as const,
  members: (active?: boolean) => ["team", "members", { active }] as const,
  analysis: (personId: string, range: DayRange) =>
    ["team", "analysis", personId, range] as const,
  removal: (personId: string) => ["team", "removal", personId] as const,
  candidates: (search: string) => ["team", "candidates", { search }] as const,
};
