"use client";

import { toast } from "sonner";

import { PullRequestForm } from "@/components/tasks/pull-request-form";
import { TaskTitle } from "@/components/tasks/task-title";
import { Button } from "@/components/ui/button";
import { Modal, ModalBody } from "@/components/ui/modal";
import { useFinishTask } from "@/hooks/tasks/use-task-mutations";
import { useNow } from "@/hooks/use-now";
import type { TaskListItem } from "@/types/api";
import { elapsedSeconds, formatDuration } from "@/utils/duration";

interface FinishTaskModalProps {
  task: TaskListItem;
  open: boolean;
  onClose: () => void;
}

/** Mostra o tempo e os pontos e pede os links das PRs (TEL-21 e TEL-22). */
export function FinishTaskModal({ task, open, onClose }: FinishTaskModalProps) {
  const now = useNow();
  const finish = useFinishTask(task.number);
  const seconds = elapsedSeconds(task, now);

  async function submit(urls: string[]) {
    const { timeSpentSeconds, pointsEarned } = await finish.mutateAsync(urls);
    onClose();
    toast(
      [
        timeSpentSeconds === null
          ? "Tarefa finalizada."
          : `Tarefa finalizada em ${formatDuration(timeSpentSeconds)}.`,
        pointsEarned && `+${pointsEarned} no ranking.`,
      ]
        .filter(Boolean)
        .join(" "),
    );
  }

  return (
    <Modal open={open} onClose={onClose} title="Finalizar tarefa">
      <ModalBody>
        <p className="mb-[18px]">
          <TaskTitle task={task} />
        </p>
        <div className="mb-5 flex flex-wrap gap-9">
          {seconds !== null && (
            <Score value={formatDuration(seconds)} label="tempo gasto" />
          )}
          {task.points && (
            <Score
              value={`+${task.points}`}
              label={task.points > 1 ? "pontos" : "ponto"}
            />
          )}
        </div>
        <PullRequestForm
          urls={[]}
          onSubmit={submit}
          onCancel={onClose}
          cancelLabel="Voltar"
          action={(isSubmitting) => (
            <Button type="submit" variant="success" disabled={isSubmitting}>
              {isSubmitting ? "Finalizando..." : "Finalizar"}
            </Button>
          )}
        />
      </ModalBody>
    </Modal>
  );
}

function Score({ value, label }: { value: string; label: string }) {
  return (
    <p>
      <span className="block text-4xl leading-[1.15] font-semibold tabular-nums">
        {value}
      </span>
      <span className="text-ink-soft">{label}</span>
    </p>
  );
}
