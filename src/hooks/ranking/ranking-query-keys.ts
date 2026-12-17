import type { DayRange } from "@/types/period";

export const rankingKeys = {
  of: (range: DayRange) => ["ranking", range] as const,
};
