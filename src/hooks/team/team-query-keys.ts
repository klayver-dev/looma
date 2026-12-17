import type { MemberStatsQuery } from "@/types/member-stats-query";

export const teamKeys = {
  all: ["team"] as const,
  stats: (query: MemberStatsQuery) => ["team", "stats", query] as const,
  members: (active?: boolean) => ["team", "members", { active }] as const,
  candidates: (search: string) => ["team", "candidates", { search }] as const,
};
