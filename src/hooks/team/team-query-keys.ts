export const teamKeys = {
  all: ["team"] as const,
  members: (active?: boolean) => ["team", "members", { active }] as const,
  candidates: (search: string) => ["team", "candidates", { search }] as const,
};
