"use client";

import { TaskTitle } from "@/components/tasks/task-title";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import type { MemberAnalysis, TaskTime } from "@/types/api";
import { formatDuration } from "@/utils/duration";

const STYLE =
  "flex min-w-0 flex-col items-start rounded-xl border border-line bg-panel px-[17px] py-[15px] text-left";

/** Tarefa mais rápida e mais demorada do período (TEL-51). */
export function MemberRecords({ analysis }: { analysis: MemberAnalysis }) {
  const { fastest, slowest, completedTasks } = analysis;
  const emptyText = completedTasks
    ? "Nenhuma outra tarefa no período."
    : "Nenhuma tarefa no período.";
  return (
    <div className="mt-3 mb-2.5 grid gap-3 @min-[760px]:grid-cols-2">
      <TaskRecord label="Tarefa mais rápida" time={fastest} emptyText={emptyText} />
      {/* Com uma tarefa só, ela já é a mais rápida. */}
      <TaskRecord
        label="Tarefa mais demorada"
        time={completedTasks > 1 ? slowest : null}
        emptyText={emptyText}
      />
    </div>
  );
}

interface TaskRecordProps {
  label: string;
  time: TaskTime | null;
  emptyText: string;
}

function TaskRecord({ label, time, emptyText }: TaskRecordProps) {
  const { setOpenTask } = useOpenTask();
  const title = <span className="text-[13px] text-ink-soft">{label}</span>;
  if (!time)
    return (
      <div className={STYLE}>
        {title}
        <span className="mt-1 text-ink-soft">{emptyText}</span>
      </div>
    );

  return (
    <button
      type="button"
      onClick={() => setOpenTask(time.task.number)}
      className={`${STYLE} cursor-pointer outline-none hover:border-ink-soft focus-visible:outline-2 focus-visible:outline-brand-light`}
    >
      {title}
      <b className="text-[22px] leading-[1.4] font-semibold tabular-nums">
        {formatDuration(time.seconds)}
      </b>
      <span className="wrap-anywhere">
        <TaskTitle task={time.task} />
      </span>
      <small className="text-xs text-ink-soft tabular-nums">
        #{time.task.number}
      </small>
    </button>
  );
}
