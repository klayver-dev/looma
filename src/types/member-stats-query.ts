/** Busca, condições, ordem e página da lista do time, com os nomes do contrato. */
export interface MemberStatsQuery {
  search?: string;
  condition?: string[];
  match?: "all" | "any";
  sort?: string[];
  page?: number;
  pageSize?: number;
}
