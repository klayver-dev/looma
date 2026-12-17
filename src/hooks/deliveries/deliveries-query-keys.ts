import type { Day } from "@/utils/dates";

export const deliveriesKeys = {
  list: (day: Day | null) => ["deliveries", "list", day] as const,
  days: (month: string) => ["deliveries", "days", month] as const,
};
