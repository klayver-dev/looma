import type { StatusCount } from "@/types/api";

export interface DeliveryTotals {
  delivered: number;
  pending: number;
  total: number;
  /** Inteiro, arredondado para baixo. */
  percent: number;
}

/**
 * Entrega a partir da quantidade em cada status (PRJ-18). Aguardando
 * aprovação, Recusada e Cancelada ficam de fora.
 */
export function deliveryTotals(counts: readonly StatusCount[]): DeliveryTotals {
  let delivered = 0;
  let pending = 0;
  for (const { status, count } of counts) {
    if (status.function === "done") delivered += count;
    if (status.function === "todo" || status.function === "in_progress")
      pending += count;
  }
  const total = delivered + pending;
  return {
    delivered,
    pending,
    total,
    percent: total ? Math.floor((100 * delivered) / total) : 0,
  };
}
