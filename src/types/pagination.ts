import type { Pagination } from "@/types/api";

/** Lista dividida em páginas. */
export interface Page<T> {
  items: T[];
  pagination: Pagination;
}

/** Lista contínua, que carrega mais ao descer. */
export interface CursorPage<T> {
  items: T[];
  /** `null` no fim da lista. */
  nextCursor: string | null;
}

export type PageSize = Pagination["pageSize"];
