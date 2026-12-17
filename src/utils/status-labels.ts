import type { Color, Status, StatusFunction } from "@/types/api";

/** Para que serve cada status inicial (FLX-15). */
const FUNCTION_TEXTS: Record<StatusFunction, string> = {
  pending_approval: "Tarefa criada por dev, esperando o admin.",
  rejected: "O admin não aprovou.",
  todo: "Liberada e ainda não começou.",
  in_progress: "O dev está fazendo e o tempo conta.",
  done: "Finalizada, com os pontos contados.",
  canceled: "Não será feita.",
};

export const COLOR_LABELS: Record<Color, string> = {
  gray: "Cinza",
  blue: "Azul",
  cyan: "Ciano",
  green: "Verde",
  yellow: "Amarelo",
  orange: "Laranja",
  red: "Vermelho",
  pink: "Rosa",
  purple: "Roxo",
  brown: "Marrom",
};

/** O status inicial que tem a mesma função deste. */
export const baseStatus = (statuses: readonly Status[], status: Status) =>
  statuses.find((item) => item.fixed && item.function === status.function);

export function statusText(
  status: Status,
  statuses: readonly Status[],
): string {
  if (status.fixed) return FUNCTION_TEXTS[status.function];
  const base = baseStatus(statuses, status);
  return `Etapa criada por você. Conta como ${base?.name ?? "outro status"}.`;
}
