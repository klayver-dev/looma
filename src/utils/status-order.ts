import type { Status, StatusFunction } from "@/types/api";

/** Ordem das abas e da lista: primeiro o que está em andamento. */
const LIST_ORDER: StatusFunction[] = [
  "in_progress",
  "todo",
  "pending_approval",
  "rejected",
  "done",
  "canceled",
];

/** Os status criados pelo admin ficam junto dos que têm a mesma função. */
export function inListOrder<T>(
  items: readonly T[],
  statusOf: (item: T) => Pick<Status, "function">,
): T[] {
  const position = (item: T) => LIST_ORDER.indexOf(statusOf(item).function);
  return [...items].sort((a, b) => position(a) - position(b));
}
