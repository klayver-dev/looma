import type { TaskFilters, TaskListQuery } from "@/types/task-filters";

export const tasksKeys = {
  all: ["tasks"] as const,
  list: (query: TaskListQuery) => ["tasks", "list", query] as const,
  pages: ["tasks", "pages"] as const,
  pagesOf: (query: TaskListQuery) => ["tasks", "pages", query] as const,
  allCounts: ["tasks", "counts"] as const,
  counts: (filters: TaskFilters) => ["tasks", "counts", filters] as const,
};
