import type { TaskFilters, TaskListQuery } from "@/types/task-filters";

export const tasksKeys = {
  all: ["tasks"] as const,
  list: (query: TaskListQuery) => ["tasks", "list", query] as const,
  counts: (filters: TaskFilters) => ["tasks", "counts", filters] as const,
};
