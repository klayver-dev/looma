"use client";

import { PersonAvatar } from "@/components/common/person-avatar";
import { TaskTitle } from "@/components/tasks/task-title";
import { Chip } from "@/components/ui/chip";
import { Help } from "@/components/ui/help";
import { ListItem } from "@/components/ui/list-item";
import { TitledPanel } from "@/components/ui/panel";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import { useNow } from "@/hooks/use-now";
import type { RunningTask } from "@/types/api";
import { formatDuration } from "@/utils/duration";
import { RUNNING_HELP } from "@/utils/help-texts";

interface RunningPanelProps {
  tasks: readonly RunningTask[];
  /** Quando os tempos chegaram. Daí em diante a tela conta sozinha. */
  loadedAt: number;
}

/** Tarefas iniciadas, com aviso nas que passaram da média do SP (TEL-60). */
export function RunningPanel({ tasks, loadedAt }: RunningPanelProps) {
  const { setOpenTask } = useOpenTask();
  const now = useNow();
  const passed = Math.max(0, now - loadedAt) / 1000;

  return (
    <TitledPanel
      title={
        <>
          Contando agora <Help about="contando agora">{RUNNING_HELP}</Help>
        </>
      }
    >
      {!tasks.length && (
        <p className="text-ink-soft">Nenhuma tarefa iniciada.</p>
      )}
      {tasks.map(({ task, assignee, points, seconds, overAverage }) => (
        <ListItem
          key={task.number}
          leading={<PersonAvatar person={assignee} />}
          title={<TaskTitle task={task} />}
          detail={[assignee.name, points && `${points} SP`]
            .filter(Boolean)
            .join(" · ")}
          trailing={
            <span className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
              {overAverage && <Chip color="yellow">Acima da média</Chip>}
              <b className="font-semibold whitespace-nowrap tabular-nums">
                {formatDuration(seconds + passed)}
              </b>
            </span>
          }
          onClick={() => setOpenTask(task.number)}
        />
      ))}
    </TitledPanel>
  );
}
