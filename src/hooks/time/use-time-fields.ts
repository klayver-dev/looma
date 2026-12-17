"use client";

import { useSession } from "@/contexts/session-context";
import { useProjects } from "@/hooks/projects/use-projects-queries";
import { useMembers } from "@/hooks/team/use-team-queries";
import type { TableField } from "@/types/table";
import { TASK_TYPE_OPTIONS } from "@/utils/task-labels";

const HOUR = 3600;

/** Campos que ordenam e filtram a tabela de tempo, com os nomes do contrato. */
export function useTimeFields(): TableField[] {
  const { isAdmin } = useSession();
  const projects = useProjects();
  const members = useMembers();

  const fields: TableField[] = [
    { id: "name", label: "Tarefa", type: "text" },
    {
      id: "assignee",
      label: "Pessoa",
      type: "option",
      options: members.data?.map(({ id, name }) => ({
        value: id,
        label: name,
      })),
    },
    {
      id: "project",
      label: "Projeto",
      type: "option",
      options: projects.data?.items
        .filter(({ personal }) => !personal)
        .map(({ id, name }) => ({ value: id, label: name })),
    },
    { id: "type", label: "Tipo", type: "option", options: TASK_TYPE_OPTIONS },
    { id: "points", label: "SP", type: "number" },
    { id: "completedAt", label: "Finalizada", type: "date" },
    {
      id: "seconds",
      label: "Tempo",
      type: "number",
      placeholder: "Em horas",
      scale: HOUR,
    },
    {
      id: "secondsPerPoint",
      label: "Por ponto",
      type: "number",
      placeholder: "Em horas",
      scale: HOUR,
    },
    { id: "versusAveragePercent", label: "Contra a média (%)", type: "number" },
  ];
  return isAdmin ? fields : fields.filter(({ id }) => id !== "assignee");
}
