"use client";

import { ProjectLogo } from "@/components/common/project-logo";
import { StatusChip } from "@/components/tasks/task-chips";
import { TaskTitle } from "@/components/tasks/task-title";
import { ListItem } from "@/components/ui/list-item";
import { TitledPanel } from "@/components/ui/panel";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import type { TaskListItem } from "@/types/api";
import { PRIORITY_LABELS } from "@/utils/task-labels";

interface NextTasksPanelProps {
  /** Até 5, na ordem em que devem ser feitas. */
  tasks: readonly TaskListItem[];
  /** Todas as iniciadas e as que estão para fazer. */
  total: number;
}

export function NextTasksPanel({ tasks, total }: NextTasksPanelProps) {
  const { setOpenTask } = useOpenTask();

  return (
    <TitledPanel title="Suas próximas tarefas">
      {!tasks.length && (
        <p className="text-ink-soft">Nenhuma tarefa para fazer.</p>
      )}
      {tasks.map((task) => (
        <ListItem
          key={task.number}
          leading={<ProjectLogo project={task.project} />}
          title={<TaskTitle task={task} />}
          detail={[
            task.project.name,
            task.points && `${task.points} SP`,
            PRIORITY_LABELS[task.priority],
          ]
            .filter(Boolean)
            .join(" · ")}
          trailing={<StatusChip status={task.status} />}
          onClick={() => setOpenTask(task.number)}
        />
      ))}
      {total > tasks.length && (
        <p className="mt-2 text-ink-soft">E mais {total - tasks.length}.</p>
      )}
    </TitledPanel>
  );
}
