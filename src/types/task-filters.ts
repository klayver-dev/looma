import type { Priority, StatusFunction, TaskType } from "@/types/api";

/** Filtros da lista de tarefas, com os nomes do contrato. */
export interface TaskFilters {
  search?: string;
  assigneeId?: string;
  clientId?: string;
  projectId?: string;
  type?: TaskType;
  version?: number;
  priority?: Priority;
  layer?: string;
  completedFrom?: string;
  completedTo?: string;
  condition?: string[];
  match?: "all" | "any";
}

export interface TaskListQuery extends TaskFilters {
  statusId?: string;
  statusFunction?: StatusFunction | StatusFunction[];
  sort?: string[];
  page?: number;
  pageSize?: number;
}
