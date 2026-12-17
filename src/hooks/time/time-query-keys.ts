import type { TimeFilters, TimeTasksQuery } from "@/types/time-filters";

export const timeKeys = {
  summary: (filters: TimeFilters) => ["time", "summary", filters] as const,
  tasks: (query: TimeTasksQuery) => ["time", "tasks", query] as const,
};
