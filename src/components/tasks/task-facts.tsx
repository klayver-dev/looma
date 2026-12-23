"use client";

import type { ReactNode } from "react";

import { AssigneeSelect } from "@/components/tasks/assignee-select";
import { EditTimeButton } from "@/components/tasks/edit-time-button";
import {
  PointsSelect,
  PrioritySelect,
  StatusSelect,
} from "@/components/tasks/task-fact-selects";
import { Help } from "@/components/ui/help";
import { useNow } from "@/hooks/use-now";
import type { Task } from "@/types/api";
import { elapsedSeconds, formatDuration } from "@/utils/duration";
import { POINTS_HELP } from "@/utils/task-labels";

/** O que a pessoa acompanha e muda na tarefa, ao lado da descrição (TEL-87). */
export function TaskFacts({ task }: { task: Task }) {
  const now = useNow();
  const seconds = elapsedSeconds(task, now);

  return (
    <dl className="grid grid-cols-[86px_minmax(0,1fr)] items-center gap-x-2 gap-y-2">
      <Fact label="Status">
        <StatusSelect task={task} />
      </Fact>
      <Fact label="Responsável">
        <AssigneeSelect task={task} />
      </Fact>
      <Fact label="Prioridade">
        <PrioritySelect task={task} />
      </Fact>
      {!task.project.personal && (
        <Fact label="SP" help={<Help about="SP">{POINTS_HELP}</Help>}>
          <PointsSelect task={task} />
        </Fact>
      )}
      {seconds !== null && (
        <Fact label="Tempo">
          <span className="tabular-nums">{formatDuration(seconds)}</span>
          <EditTimeButton task={task} />
        </Fact>
      )}
      {task.previousTimes?.map(({ person, seconds: spent }) => (
        <Fact key={person.id} label="Tempo antes">
          {person.name}
          <span className="text-ink-soft tabular-nums">
            {formatDuration(spent)}
          </span>
        </Fact>
      ))}
    </dl>
  );
}

interface FactProps {
  label: string;
  help?: ReactNode;
  children: ReactNode;
}

function Fact({ label, help, children }: FactProps) {
  return (
    <>
      <dt className="flex items-center gap-1.5 text-ink-soft">
        {label}
        {help}
      </dt>
      <dd className="flex min-w-0 flex-wrap items-center gap-[7px] wrap-anywhere">
        {children}
      </dd>
    </>
  );
}
