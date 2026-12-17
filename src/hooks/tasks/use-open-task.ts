"use client";

import { useUrlState } from "@/hooks/use-url-state";

/** A tarefa aberta fica no endereço, então o link abre direto nela (TEL-13). */
export function useOpenTask() {
  const [params, update] = useUrlState();
  const number = Number(params.get("tarefa"));

  return {
    openTask: Number.isInteger(number) && number > 0 ? number : null,
    setOpenTask: (next: number | null) => update({ tarefa: next }),
  };
}
