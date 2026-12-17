"use client";

import { TaskTitle } from "@/components/tasks/task-title";
import { ListItem } from "@/components/ui/list-item";
import { TitledPanel } from "@/components/ui/panel";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import type { TaskTime } from "@/types/api";
import { formatDuration } from "@/utils/duration";

interface ExtremesPanelProps {
  title: string;
  times: readonly TaskTime[];
}

/** Lista das mais demoradas ou das mais rápidas. */
export function ExtremesPanel({ title, times }: ExtremesPanelProps) {
  const { setOpenTask } = useOpenTask();

  return (
    <TitledPanel title={title}>
      {!times.length && <p className="text-ink-soft">Nada no período.</p>}
      {times.map(({ task, seconds }) => (
        <ListItem
          key={task.number}
          title={<TaskTitle task={task} />}
          detail={`#${task.number}`}
          trailing={
            <b className="font-semibold whitespace-nowrap tabular-nums">
              {formatDuration(seconds)}
            </b>
          }
          onClick={() => setOpenTask(task.number)}
        />
      ))}
    </TitledPanel>
  );
}
