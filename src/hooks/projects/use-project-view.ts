"use client";

import { FIRST_PAGE } from "@/hooks/use-table-state";
import { useUrlState } from "@/hooks/use-url-state";

/** Versão e pessoa escolhidas na página do projeto. Ficam no endereço. */
export function useProjectView() {
  const [params, update] = useUrlState();
  const version = Number(params.get("versao"));

  return {
    version: Number.isInteger(version) && version > 0 ? version : undefined,
    personId: params.get("pessoa") ?? undefined,
    // Quem foi escolhido pode não ter tarefa na outra versão.
    setVersion: (next: number | undefined) =>
      update({
        versao: next ? String(next) : null,
        pessoa: null,
        ...FIRST_PAGE,
      }),
    setPerson: (next: string | undefined) =>
      update({ pessoa: next ?? null, ...FIRST_PAGE }),
  };
}
