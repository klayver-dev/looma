"use client";

import { useSession } from "@/contexts/session-context";
import { FIRST_PAGE } from "@/hooks/use-table-state";
import { useUrlState } from "@/hooks/use-url-state";
import type { Preferences } from "@/types/api";
import type { TaskFilters } from "@/types/task-filters";
import { PRIORITY_OPTIONS, TASK_TYPE_OPTIONS } from "@/utils/task-labels";

export type TasksView = Preferences["tasksView"];

const VIEWS: Record<string, TasksView> = {
  lista: "list",
  kanban: "kanban",
  cartoes: "cards",
};

/** Os filtros de cada campo, pelo nome que aparece no endereço. */
export interface TaskFilterValues {
  busca: string;
  pessoa: string;
  cliente: string;
  projeto: string;
  tipo: string;
  prioridade: string;
  camada: string;
  status: string;
}

const NAMES: (keyof TaskFilterValues)[] = [
  "busca",
  "pessoa",
  "cliente",
  "projeto",
  "tipo",
  "prioridade",
  "camada",
  "status",
];

/** Filtros da tela Tarefas, guardados no endereço (TEL-07 e TEL-26). */
export function useTaskFilters() {
  const { me } = useSession();
  const [params, update] = useUrlState();

  const values = Object.fromEntries(
    NAMES.map((name) => [name, params.get(name) ?? ""]),
  ) as unknown as TaskFilterValues;

  const filters: TaskFilters = {
    search: values.busca || undefined,
    assigneeId: values.pessoa || undefined,
    clientId: values.cliente || undefined,
    projectId: values.projeto || undefined,
    type: TASK_TYPE_OPTIONS.find(({ value }) => value === values.tipo)?.value,
    priority: PRIORITY_OPTIONS.find(({ value }) => value === values.prioridade)
      ?.value,
    layer: values.camada || undefined,
  };

  return {
    values,
    /** Sem o status, que as abas contam à parte. */
    filters,
    statusId: values.status || undefined,
    isFiltered: NAMES.some((name) => values[name]),
    setFilter: (changes: Partial<TaskFilterValues>) =>
      update({ ...changes, ...FIRST_PAGE }),
    clear: () =>
      update({
        ...Object.fromEntries(
          NAMES.filter((name) => name !== "pessoa").map((name) => [name, null]),
        ),
        ...FIRST_PAGE,
      }),
    view: VIEWS[params.get("visao") ?? ""] ?? me.preferences.tasksView,
    setView: (view: TasksView) =>
      update({
        visao: Object.keys(VIEWS).find((name) => VIEWS[name] === view),
      }),
  };
}
