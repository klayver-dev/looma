/** Filtros da lista de projetos, com os nomes do contrato. */
export interface ProjectFilters {
  search?: string;
  clientId?: string;
  status?: "active" | "archived";
}

/** Busca, condições, ordem e página da tela Projetos. */
export interface ProjectStatsQuery {
  search?: string;
  clientId?: string;
  condition?: string[];
  match?: "all" | "any";
  sort?: string[];
  page?: number;
  pageSize?: number;
}
