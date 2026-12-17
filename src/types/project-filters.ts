/** Filtros da lista de projetos, com os nomes do contrato. */
export interface ProjectFilters {
  search?: string;
  clientId?: string;
  status?: "active" | "archived";
}
