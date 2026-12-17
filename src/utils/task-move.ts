import type { Status, TaskListItem } from "@/types/api";

/** O que arrastar um cartão pode fazer. */
export type TaskMove = "approve" | "start" | "finish" | "change_status";

type Moving = Pick<TaskListItem, "status" | "allowedActions">;
type Target = Pick<Status, "id" | "function" | "fixed">;

/**
 * Diz o que acontece ao soltar a tarefa em outro status, com as mesmas
 * permissões dos botões (TEL-39). `null` quando a pessoa não pode.
 */
export function moveFor(
  { status, allowedActions }: Moving,
  target: Target,
  isAdmin: boolean,
): TaskMove | null {
  const can = (action: (typeof allowedActions)[number]) =>
    allowedActions.includes(action);
  if (status.id === target.id) return null;

  // FLX-17
  if (status.function === target.function)
    return can("change_status") ? "change_status" : null;

  // As outras ações sempre levam ao status inicial da função.
  if (!target.fixed) return null;
  if (target.function === "in_progress") return can("start") ? "start" : null;
  if (target.function === "done") return can("finish") ? "finish" : null;
  if (target.function === "todo") {
    if (can("approve")) return "approve";
    // FLX-02: só o admin devolve uma Iniciada.
    const goesBack = status.function === "in_progress" && isAdmin;
    return goesBack && can("change_status") ? "change_status" : null;
  }
  return null;
}
