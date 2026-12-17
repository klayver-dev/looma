"use client";

import { useProjects } from "@/hooks/projects/use-projects-queries";
import { useStatuses } from "@/hooks/statuses/use-statuses-queries";
import { useMembers } from "@/hooks/team/use-team-queries";
import type { TableField } from "@/types/table";
import { PRIORITY_OPTIONS, TASK_TYPE_OPTIONS } from "@/utils/task-labels";

const toOptions = (items: readonly { id: string; name: string }[] = []) =>
  items.map(({ id, name }) => ({ value: id, label: name }));

/** Campos que ordenam e filtram a tabela de tarefas, com os nomes do contrato. */
export function useTaskFields(): TableField[] {
  const statuses = useStatuses();
  const projects = useProjects();
  const members = useMembers();

  return [
    { id: "name", label: "Tarefa", type: "text" },
    {
      id: "status",
      label: "Status",
      type: "option",
      options: toOptions(statuses.data),
    },
    {
      id: "project",
      label: "Projeto",
      type: "option",
      options: toOptions(projects.data?.items),
    },
    { id: "type", label: "Tipo", type: "option", options: TASK_TYPE_OPTIONS },
    {
      id: "priority",
      label: "Prioridade",
      type: "option",
      options: PRIORITY_OPTIONS,
    },
    { id: "points", label: "SP", type: "number" },
    {
      id: "assignee",
      label: "Responsável",
      type: "option",
      options: toOptions(members.data),
    },
    { id: "number", label: "ID", type: "number" },
    { id: "createdAt", label: "Criada em", type: "date" },
    { id: "completedAt", label: "Concluída em", type: "date" },
  ];
}
