"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

export type UrlChanges = Record<
  string,
  string | number | readonly string[] | null | undefined
>;

/**
 * Filtros, abas e páginas ficam no endereço, para o link abrir igual. Valor
 * vazio sai do endereço. Trocar não recarrega a página nem rola a tela.
 */
export function useUrlState() {
  const params = useSearchParams();

  const update = useCallback((changes: UrlChanges) => {
    // Lê na hora, para duas trocas seguidas não perderem a primeira.
    const next = new URLSearchParams(window.location.search);
    for (const [name, value] of Object.entries(changes)) {
      next.delete(name);
      if (value === null || value === undefined || value === "") continue;
      const values = typeof value === "object" ? value : [String(value)];
      for (const item of values) next.append(name, item);
    }
    const query = next.toString();
    window.history.replaceState(
      null,
      "",
      query ? `?${query}` : window.location.pathname,
    );
  }, []);

  return [params, update] as const;
}
