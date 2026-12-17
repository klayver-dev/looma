/** Até cinco páginas, com a atual no meio quando dá. */
export function pageNumbers(page: number, totalPages: number): number[] {
  const first = Math.max(1, Math.min(page - 2, totalPages - 4));
  return Array.from(
    { length: Math.min(5, totalPages) },
    (_, index) => first + index,
  );
}
