"use client";

import { TaskTitle } from "@/components/tasks/task-title";
import { Chip, type ChipColor } from "@/components/ui/chip";
import { ListItem } from "@/components/ui/list-item";
import { TitledPanel } from "@/components/ui/panel";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import type { AttentionItem } from "@/types/api";

const SHOWN = 5;

const REASONS: Record<
  AttentionItem["reason"],
  { label: string; color: ChipColor; detail: string }
> = {
  rejected: {
    label: "Recusado",
    color: "red",
    detail: "Corrija e reenvie para aprovação",
  },
  awaiting_approval: {
    label: "Esperando aprovação",
    color: "yellow",
    detail: "Abra para aprovar ou recusar",
  },
  high_priority_bug: {
    label: "Bug parado",
    color: "red",
    detail: "Prioridade alta e ainda não foi iniciado",
  },
  over_average_time: {
    label: "Demorando",
    color: "orange",
    detail: "Passou da média das tarefas do mesmo SP",
  },
};

interface AttentionPanelProps {
  items: readonly AttentionItem[];
  /** O dev só vê as tarefas dele, então o nome sobra. */
  showAssignee: boolean;
}

/** Tarefas que precisam de alguma ação (TEL-80 e TEL-84). */
export function AttentionPanel({ items, showAssignee }: AttentionPanelProps) {
  const { setOpenTask } = useOpenTask();

  return (
    <TitledPanel title="Precisa de atenção">
      {!items.length && <p className="text-ink-soft">Tudo em dia.</p>}
      {items.slice(0, SHOWN).map(({ reason, task, assignee }) => {
        const { label, color, detail } = REASONS[reason];
        return (
          <ListItem
            key={`${reason} ${task.number}`}
            title={<TaskTitle task={task} />}
            detail={showAssignee ? `${detail} · ${assignee.name}` : detail}
            trailing={<Chip color={color}>{label}</Chip>}
            onClick={() => setOpenTask(task.number)}
          />
        );
      })}
      {items.length > SHOWN && (
        <p className="mt-2 text-ink-soft">E mais {items.length - SHOWN}.</p>
      )}
    </TitledPanel>
  );
}
