"use client";

import { useUrlState } from "@/hooks/use-url-state";
import type { PageSize } from "@/types/pagination";
import type {
  TableCondition,
  TableField,
  TableQuery,
  TableState,
} from "@/types/table";
import {
  parseCondition,
  serializeCondition,
  toApiCondition,
} from "@/utils/table-conditions";

export const PAGE_SIZES: readonly PageSize[] = [10, 25, 50, 100];

/** Volta à primeira página. Vale para qualquer troca de filtro ou de ordem. */
export const FIRST_PAGE = { pagina: null };

/** Ordem, página e condições de uma tabela, guardadas no endereço (VIS-11). */
export function useTableState(fields: readonly TableField[]) {
  const [params, update] = useUrlState();

  const sort = params.get("ordem");
  const page = Number(params.get("pagina"));
  const pageSize = Number(params.get("porPagina"));
  const state: TableState = {
    sort: fields.some(({ id }) => id === sort?.replace(/^-/, "")) ? sort : null,
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: PAGE_SIZES.find((size) => size === pageSize) ?? 10,
    conditions: params
      .getAll("filtro")
      .map((text) => parseCondition(text, fields))
      .filter((condition) => condition !== null),
    match: params.get("juntar") === "ou" ? "any" : "all",
  };

  const filtering = state.conditions.length > 0;
  const query: TableQuery = {
    sort: state.sort ? [state.sort] : undefined,
    page: state.page,
    pageSize: state.pageSize,
    condition: filtering
      ? state.conditions.map((condition) => toApiCondition(condition, fields))
      : undefined,
    match: filtering ? state.match : undefined,
  };

  return {
    state,
    query,
    setSort: (next: string | null) => update({ ordem: next, ...FIRST_PAGE }),
    setPage: (next: number) => update({ pagina: next > 1 ? next : null }),
    setPageSize: (next: PageSize) =>
      update({ porPagina: next === 10 ? null : next, ...FIRST_PAGE }),
    setConditions: (next: TableCondition[], match: TableState["match"]) =>
      update({
        filtro: next.map(serializeCondition),
        juntar: match === "any" ? "ou" : null,
        ...FIRST_PAGE,
      }),
  };
}

export type TableController = ReturnType<typeof useTableState>;
