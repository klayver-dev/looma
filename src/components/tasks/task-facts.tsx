"use client";

import type { ReactNode } from "react";

import { AssigneeSelect } from "@/components/tasks/assignee-select";
import { EditTimeButton } from "@/components/tasks/edit-time-button";
import { TypeChip } from "@/components/tasks/task-chips";
import {
  PointsSelect,
  PrioritySelect,
  StatusSelect,
} from "@/components/tasks/task-fact-selects";
import { Tag } from "@/components/ui/chip";
import { Help } from "@/components/ui/help";
import { useNow } from "@/hooks/use-now";
import type { Task } from "@/types/api";
import { elapsedSeconds, formatDuration } from "@/utils/duration";
import { POINTS_HELP } from "@/utils/task-labels";

/** Dados da tarefa, ao lado da descrição (TEL-08 e TEL-09). */
export function TaskFacts({ task }: { task: Task }) {
  const now = useNow();
  const seconds = elapsedSeconds(task, now);

  return (
    <dl className="grid grid-cols-[92px_minmax(0,1fr)] items-center gap-x-2.5 gap-y-2">
      <Fact label="ID">
        <span className="tabular-nums">#{task.number}</span>
      </Fact>
      <Fact label="Status">
        <StatusSelect task={task} />
      </Fact>
      <Fact label="Responsável">
        <AssigneeSelect task={task} />
      </Fact>
      <Fact label="Criada por">{task.creator.name}</Fact>
      <Fact label="Projeto">
        {task.project.name}
        <Tag>v{task.version}</Tag>
        {task.project.personal && <Tag>Pessoal</Tag>}
      </Fact>
      <Fact label="Tipo">
        <TypeChip type={task.type} />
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
