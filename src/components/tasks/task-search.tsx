"use client";

import { ProjectLogo } from "@/components/common/project-logo";
import { SuggestSearch } from "@/components/common/suggest-search";
import { StatusChip } from "@/components/tasks/task-chips";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import { useTasks } from "@/hooks/tasks/use-tasks-queries";
import { useDebouncedText } from "@/hooks/use-debounced-text";
import { plural } from "@/utils/text";

const MAX_SUGGESTIONS = 6;

interface TaskSearchProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

/** Busca por nome ou #ID. A lista filtra, e as sugestões abrem a tarefa. */
export function TaskSearch({ value, onChange, className }: TaskSearchProps) {
  const { setOpenTask } = useOpenTask();
  const [text, setText] = useDebouncedText(value, onChange);
  const search = value.trim();
  const { data } = useTasks({ search, pageSize: 10 }, search !== "");
  const total = data?.pagination.totalItems ?? 0;

  return (
    <SuggestSearch
      label="Buscar por nome ou ID"
      placeholder="Buscar por nome ou #ID"
      className={className}
      value={text}
      onChange={setText}
      suggestions={
        search
          ? data?.items.slice(0, MAX_SUGGESTIONS).map((task) => ({
              id: String(task.number),
              title: task.name,
              detail: `#${task.number} · ${task.project.name} · ${task.assignee.name}`,
              leading: <ProjectLogo project={task.project} />,
              trailing: <StatusChip status={task.status} />,
            }))
          : undefined
      }
      summary={
        total ? plural(total, "tarefa", "tarefas") : "Nenhuma tarefa encontrada."
      }
      onPick={(id) => setOpenTask(Number(id))}
    />
  );
}
