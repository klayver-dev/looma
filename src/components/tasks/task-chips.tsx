import { Chip, type ChipColor } from "@/components/ui/chip";
import type { Priority, Status, TaskType } from "@/types/api";
import { PRIORITY_LABELS, TASK_TYPE_LABELS } from "@/utils/task-labels";

const PRIORITY_COLORS: Record<Priority, ChipColor> = {
  high: "orange",
  medium: "yellow",
  low: "gray",
};

export function StatusChip({ status }: { status: Status }) {
  return (
    <Chip color={status.color} dot>
      {status.name}
    </Chip>
  );
}

export function PriorityChip({ priority }: { priority: Priority }) {
  return (
    <Chip color={PRIORITY_COLORS[priority]}>{PRIORITY_LABELS[priority]}</Chip>
  );
}

/** Só o Bug tem cor, para chamar atenção. */
export function TypeChip({ type }: { type: TaskType }) {
  if (type === "bug") return <Chip color="red">{TASK_TYPE_LABELS.bug}</Chip>;
  return <span className="text-ink-soft">{TASK_TYPE_LABELS[type]}</span>;
}
