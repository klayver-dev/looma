import type { TaskFilters } from "@/types/task-filters";

export const tasksKeys = {
  all: ["tasks"] as const,
  counts: (filters: TaskFilters) => ["tasks", "counts", filters] as const,
};
