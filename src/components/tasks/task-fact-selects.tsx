"use client";

import { toast } from "sonner";

import { PriorityChip, StatusChip } from "@/components/tasks/task-chips";
import { Dot } from "@/components/ui/chip";
import { Select } from "@/components/ui/select";
import { useSession } from "@/contexts/session-context";
import { useStatuses } from "@/hooks/statuses/use-statuses-queries";
import {
  useChangeStatus,
  useUpdateTask,
} from "@/hooks/tasks/use-task-mutations";
import { POINTS } from "@/schemas/task-schema";
import { errorMessage } from "@/services/api/api-error";
import type { Task } from "@/types/api";
import { PRIORITY_OPTIONS } from "@/utils/task-labels";
import { moveFor } from "@/utils/task-move";

const onError = (error: unknown) => toast.error(errorMessage(error));

/** Troca entre os status que a pessoa pode escolher (FLX-17). */
export function StatusSelect({ task }: { task: Task }) {
  const { isAdmin } = useSession();
  const { data: statuses = [] } = useStatuses();
  const change = useChangeStatus(task.number);
  const options = statuses.filter(
    (status) =>
      status.id === task.status.id ||
      moveFor(task, status, isAdmin) === "change_status",
  );
  if (options.length < 2) return <StatusChip status={task.status} />;

  return (
    <Select
      aria-label="Status"
      size="sm"
      value={change.isPending ? change.variables : task.status.id}
      options={options.map(({ id, name, color }) => ({
        value: id,
        label: name,
        icon: <Dot color={color} />,
      }))}
      onChange={(id) => {
        if (id !== task.status.id) change.mutate(id, { onError });
      }}
    />
  );
}

/** O admin muda a prioridade direto na tarefa (TAR-21). */
export function PrioritySelect({ task }: { task: Task }) {
  const { isAdmin } = useSession();
  const update = useUpdateTask(task.number);
  const closed = ["done", "canceled"].includes(task.status.function);
  if (!isAdmin || closed) return <PriorityChip priority={task.priority} />;

  return (
    <Select
      aria-label="Prioridade"
      size="sm"
      value={
        (update.isPending && update.variables.priority) || task.priority
      }
      options={PRIORITY_OPTIONS}
      onChange={(priority) => update.mutate({ priority }, { onError })}
    />
  );
}

/** Só o admin muda o SP, e nunca o de uma concluída (PTS-07 e PTS-10). */
export function PointsSelect({ task }: { task: Task }) {
  const { isAdmin } = useSession();
  const update = useUpdateTask(task.number);
  const closed = ["done", "canceled"].includes(task.status.function);
  if (!isAdmin || closed)
    return <span className="tabular-nums">{task.points}</span>;

  return (
    <Select
      aria-label="SP"
      size="sm"
      value={String(
        (update.isPending && update.variables.points) || task.points,
      )}
      options={POINTS.map((item) => ({
        value: String(item),
        label: String(item),
      }))}
      onChange={(value) =>
        update.mutate(
          { points: POINTS.find((item) => String(item) === value) },
          { onError },
        )
      }
    />
  );
}
