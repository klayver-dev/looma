"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronsUpDownIcon,
  DownloadIcon,
  SlidersHorizontalIcon,
} from "lucide-react";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";

import { LoadError } from "@/components/common/load-error";
import { ConditionFilter } from "@/components/data-table/condition-filter";
import { TablePagination } from "@/components/data-table/table-pagination";
import { Button } from "@/components/ui/button";
import { Help } from "@/components/ui/help";
import { EmptyState } from "@/components/ui/panel";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { TableController } from "@/hooks/use-table-state";
import { cn } from "@/lib/utils";
import type { Page } from "@/types/pagination";
import type { TableField } from "@/types/table";

export interface DataColumn<T> {
  /** Campo do contrato, quando a coluna ordena e filtra. */
  id: string;
  label: string;
  help?: string;
  align?: "right";
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  /** Nome da tabela para o leitor de tela. */
  label: string;
  columns: readonly DataColumn<T>[];
  /** Campos que ordenam e filtram. Podem incluir um que não é coluna. */
  fields: readonly TableField[];
  table: TableController;
  data: Page<T> | undefined;
  error: unknown;
  /** Uma troca de filtro ou de página está carregando. */
  isUpdating?: boolean;
  onRetry: () => void;
  rowKey: (row: T) => string | number;
  onRowClick?: (row: T) => void;
  onExport?: () => void;
  isExporting?: boolean;
  /** Busca da tabela, antes dos botões. */
  search?: ReactNode;
  /** Texto de quando não há nada cadastrado. */
  emptyText?: string;
  /** Há filtro fora da tabela, como as abas. */
  isFiltered?: boolean;
}

const ALIGN = { right: "text-right tabular-nums" };

/**
 * Tabela padrão do Looma, com filtro por condições, ordem e páginas (VIS-11).
 * Quem filtra, ordena e pagina é a API. No celular, cada linha vira um bloco.
 */
export function DataTable<T>({
  label,
  columns,
  fields,
  table,
  data,
  error,
  isUpdating = false,
  onRetry,
  rowKey,
  onRowClick,
  onExport,
  isExporting = false,
  search,
  emptyText = "Nada por aqui ainda.",
  isFiltered = false,
}: DataTableProps<T>) {
  const { state, setSort, setPage, setPageSize, setConditions } = table;
  const [filterOpen, setFilterOpen] = useState(state.conditions.length > 0);
  const activeFilters = state.conditions.length;

  const totalPages = data?.pagination.totalPages ?? 0;
  const pastTheEnd = totalPages > 0 && state.page > totalPages;
  useEffect(() => {
    // Acontece quando a lista encolhe com a pessoa na última página.
    if (pastTheEnd && !isUpdating) setPage(totalPages);
  }, [pastTheEnd, isUpdating, totalPages, setPage]);

  const sortField = state.sort?.replace(/^-/, "") ?? "";
  const descending = state.sort?.startsWith("-") ?? false;
  /** Crescente, decrescente e a ordem padrão. */
  const cycleSort = (id: string) => {
    if (sortField !== id) setSort(id);
    else setSort(descending ? null : `-${id}`);
  };

  const clickRow = (event: MouseEvent<HTMLElement>, row: T) => {
    // Um link dentro da linha já leva a algum lugar.
    if ((event.target as HTMLElement).closest("a")) return;
    onRowClick?.(row);
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {search}
        <Button
          variant="outline"
          aria-expanded={filterOpen}
          className={activeFilters ? "border-brand" : undefined}
          onClick={() => setFilterOpen(!filterOpen)}
        >
          <SlidersHorizontalIcon />
          Filtros
          {activeFilters > 0 && (
            <span className="rounded-md bg-panel-2 px-[7px] text-xs leading-5 tabular-nums">
              {activeFilters}
            </span>
          )}
        </Button>
        {onExport && (
          <Button variant="outline" disabled={isExporting} onClick={onExport}>
            <DownloadIcon />
            {isExporting ? "Exportando..." : "Exportar"}
          </Button>
        )}
        <div className="hidden items-center gap-2 text-[13px] text-ink-soft @max-[760px]:flex">
          Ordenar
          <Select
            aria-label="Ordenar por"
            className="w-36"
            value={sortField || "default"}
            options={[
              { value: "default", label: "Padrão" },
              ...fields.map(({ id, label: text }) => ({
                value: id,
                label: text,
              })),
            ]}
            onChange={(id) => setSort(id === "default" ? null : id)}
          />
          {sortField && (
            <Button
              variant="outline"
              size="icon"
              aria-label={descending ? "Ordem decrescente" : "Ordem crescente"}
              onClick={() => setSort(descending ? sortField : `-${sortField}`)}
            >
              {descending ? <ArrowDownIcon /> : <ArrowUpIcon />}
            </Button>
          )}
        </div>
      </div>

      {filterOpen && (
        <ConditionFilter
          fields={fields}
          conditions={state.conditions}
          match={state.match}
          onChange={setConditions}
          onClose={() => setFilterOpen(false)}
        />
      )}

      {error && !data ? (
        <LoadError error={error} onRetry={onRetry} />
      ) : !data ? (
        <TableSkeleton label={label} />
      ) : data.pagination.totalItems === 0 ? (
        <EmptyState>
          {activeFilters || isFiltered
            ? "Nada encontrado com esses filtros."
            : emptyText}
        </EmptyState>
      ) : (
        <div
          aria-busy={isUpdating}
          className={cn("transition-opacity", isUpdating && "opacity-50")}
        >
          <div className="overflow-x-auto rounded-xl border border-line bg-panel">
            {/* Os papéis se perdem quando a linha vira bloco, por isso repetidos. */}
            <table
              role="table"
              aria-label={label}
              className="w-full border-collapse text-sm @max-[760px]:block"
            >
              <thead role="rowgroup" className="@max-[760px]:hidden">
                <tr role="row">
                  {columns.map(({ id, label: text, help, align }) => {
                    const sortable = fields.some((field) => field.id === id);
                    const sorted = sortField === id;
                    const Icon = !sorted
                      ? ChevronsUpDownIcon
                      : descending
                        ? ArrowDownIcon
                        : ArrowUpIcon;
                    return (
                      <th
                        key={id}
                        role="columnheader"
                        scope="col"
                        aria-sort={
                          !sortable
                            ? undefined
                            : !sorted
                              ? "none"
                              : descending
                                ? "descending"
                                : "ascending"
                        }
                        className={cn(
                          "px-3 py-[5px] text-left text-xs font-normal whitespace-nowrap text-ink-soft",
                          align && ALIGN[align],
                        )}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          {sortable ? (
                            <button
                              type="button"
                              onClick={() => cycleSort(id)}
                              className={cn(
                                "inline-flex min-h-[29px] cursor-pointer items-center gap-1 rounded-sm outline-none hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-light",
                                sorted && "text-ink",
                              )}
                            >
                              {text}
                              <Icon
                                aria-hidden
                                className={cn(
                                  "size-3",
                                  sorted ? "text-brand" : "opacity-55",
                                )}
                              />
                            </button>
                          ) : (
                            text
                          )}
                          {help && <Help about={text}>{help}</Help>}
                        </span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody role="rowgroup" className="@max-[760px]:block">
                {data.items.map((row) => (
                  <tr
                    key={rowKey(row)}
                    role="row"
                    onClick={
                      onRowClick ? (event) => clickRow(event, row) : undefined
                    }
                    className={cn(
                      "border-t border-line @max-[760px]:flex @max-[760px]:flex-wrap @max-[760px]:gap-x-4 @max-[760px]:gap-y-1.5 @max-[760px]:px-3.5 @max-[760px]:py-3 @max-[760px]:first:border-t-0",
                      onRowClick && "cursor-pointer hover:bg-panel-2",
                    )}
                  >
                    {columns.map(({ id, label: text, align, render }, index) => (
                      <td
                        key={id}
                        role="cell"
                        className={cn(
                          "px-3 py-[9px] align-middle @max-[760px]:flex @max-[760px]:items-center @max-[760px]:gap-1.5 @max-[760px]:p-0",
                          "[[data-density=compact]_&]:py-1",
                          index === 0
                            ? "min-w-[230px] @max-[760px]:min-w-0 @max-[760px]:basis-full"
                            : "whitespace-nowrap @max-[760px]:text-[13px]",
                          align && ALIGN[align],
                        )}
                      >
                        {index > 0 && (
                          <span
                            aria-hidden
                            className="hidden text-xs text-ink-soft @max-[760px]:inline"
                          >
                            {text}
                          </span>
                        )}
                        {render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TablePagination
            pagination={data.pagination}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      )}
    </div>
  );
}

function TableSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-label={`Carregando ${label}`}
      className="overflow-hidden rounded-xl border border-line bg-panel"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 border-t border-line px-3.5 py-[11px] first:border-t-0"
        >
          <Skeleton className="size-[34px] shrink-0 rounded-[9px]" />
          <Skeleton className="h-4 w-full max-w-72" />
          <Skeleton className="ml-auto h-4 w-24 @max-[760px]:hidden" />
        </div>
      ))}
    </div>
  );
}
