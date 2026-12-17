"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Select } from "@/components/ui/select";
import { PAGE_SIZES } from "@/hooks/use-table-state";
import type { Pagination } from "@/types/api";
import type { PageSize } from "@/types/pagination";
import { pageNumbers } from "@/utils/page-numbers";

const SIZE_OPTIONS = PAGE_SIZES.map((size) => ({
  value: String(size),
  label: String(size),
}));

const pageStyle =
  "grid h-[34px] min-w-[34px] cursor-pointer place-items-center rounded-lg border border-transparent text-ink-soft tabular-nums outline-none hover:bg-panel-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-light disabled:pointer-events-none disabled:opacity-35 aria-[current=page]:border-brand aria-[current=page]:font-semibold aria-[current=page]:text-ink [&_svg]:size-4";

interface TablePaginationProps {
  pagination: Pagination;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: PageSize) => void;
}

/** Quantas linhas aparecem e em que página a tabela está (VIS-13). */
export function TablePagination({
  pagination: { page, pageSize, totalItems, totalPages },
  onPageChange,
  onPageSizeChange,
}: TablePaginationProps) {
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, totalItems);

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-[18px] gap-y-2.5 text-[13px]">
      <p className="text-ink-soft tabular-nums">
        Mostrando {first} a {last} de {totalItems}
      </p>
      <div className="ml-auto flex items-center gap-2 text-ink-soft @max-[760px]:ml-0">
        Por página
        <Select
          aria-label="Linhas por página"
          size="sm"
          className="w-[74px]"
          value={String(pageSize)}
          options={SIZE_OPTIONS}
          onChange={(size) => {
            const next = PAGE_SIZES.find((item) => String(item) === size);
            if (next) onPageSizeChange(next);
          }}
        />
      </div>
      <nav aria-label="Páginas" className="flex gap-1">
        <button
          type="button"
          className={pageStyle}
          disabled={page <= 1}
          aria-label="Página anterior"
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeftIcon />
        </button>
        {pageNumbers(page, totalPages).map((number) => (
          <button
            key={number}
            type="button"
            className={pageStyle}
            aria-current={number === page ? "page" : undefined}
            aria-label={`Página ${number}`}
            onClick={() => onPageChange(number)}
          >
            {number}
          </button>
        ))}
        <button
          type="button"
          className={pageStyle}
          disabled={page >= totalPages}
          aria-label="Próxima página"
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRightIcon />
        </button>
      </nav>
    </div>
  );
}
