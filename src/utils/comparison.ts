import type { Comparison } from "@/types/api";

/** Texto da comparação com o mês passado até o mesmo dia (TEL-78). */
export function comparisonText({ current, previous }: Comparison): string {
  const difference = Math.abs(current - previous);
  if (!difference) return "igual ao mês passado até este dia";
  return `${difference} a ${current > previous ? "mais" : "menos"} que no mês passado até este dia`;
}
