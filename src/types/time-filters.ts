/** Filtros da tela de tempo, com os nomes do contrato. */
export interface TimeFilters {
  from?: string;
  to?: string;
  assigneeId?: string;
  projectId?: string;
}

export interface TimeTasksQuery extends TimeFilters {
  search?: string;
  sort?: string[];
  condition?: string[];
  match?: "all" | "any";
  page?: number;
  pageSize?: number;
}
