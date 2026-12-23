"use client";

import { useState } from "react";

import { LoadError } from "@/components/common/load-error";
import { Markdown } from "@/components/common/markdown";
import { TaskActions } from "@/components/tasks/task-actions";
import { TaskBranch } from "@/components/tasks/task-branch";
import { TaskFacts } from "@/components/tasks/task-facts";
import { TaskHistory } from "@/components/tasks/task-history";
import { TaskMenu } from "@/components/tasks/task-menu";
import { TaskPullRequests } from "@/components/tasks/task-pull-requests";
import { TaskTitle } from "@/components/tasks/task-title";
import { Modal, ModalBody } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import { useTask } from "@/hooks/tasks/use-tasks-queries";
import type { Task } from "@/types/api";
import { TASK_TYPE_LABELS } from "@/utils/task-labels";

/** Modal da tarefa que está no endereço. Abre por cima de qualquer tela (TEL-13). */
export function TaskModal() {
  const { openTask, setOpenTask } = useOpenTask();
  // Guarda a última, para o conteúdo não sumir enquanto o modal fecha.
  const [shown, setShown] = useState(openTask);
  if (openTask !== null && openTask !== shown) setShown(openTask);
  if (shown === null) return null;

  return (
    <OpenTask
      key={shown}
      number={shown}
      open={openTask !== null}
      onClose={() => setOpenTask(null)}
    />
  );
}

interface OpenTaskProps {
  number: number;
  open: boolean;
  onClose: () => void;
}

function OpenTask({ number, open, onClose }: OpenTaskProps) {
  const { data: task, error, refetch } = useTask(number);

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={task ? <TaskHeading task={task} /> : `Tarefa #${number}`}
      actions={task && <TaskMenu task={task} />}
    >
      {task ? (
        <TaskDetails task={task} />
      ) : error ? (
        <ModalBody>
          <LoadError error={error} onRetry={() => void refetch()} />
        </ModalBody>
      ) : (
        <ModalBody>
          <div
            role="status"
            aria-label="Carregando a tarefa"
            className="flex flex-col gap-3"
          >
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        </ModalBody>
      )}
    </Modal>
  );
}

/** O que não muda no dia a dia fica em uma linha só, embaixo do nome (TEL-87). */
function TaskHeading({ task }: { task: Task }) {
  const { number, project, version, type, creator } = task;
  return (
    <>
      <TaskTitle task={task} />
      <span className="mt-1 block text-[13px] font-normal text-ink-soft">
        {[
          `#${number}`,
          `${project.name} v${version}`,
          project.personal && "Pessoal",
          TASK_TYPE_LABELS[type],
          `Criada por ${creator.name}`,
        ]
          .filter(Boolean)
          .join(" · ")}
      </span>
    </>
  );
}

const heading = "mb-2 text-[13px] font-semibold";

function TaskDetails({ task }: { task: Task }) {
  return (
    <>
      <TaskBranch task={task} />
      <div className="grid border-t border-line md:grid-cols-[minmax(0,1fr)_325px]">
        <div className="min-w-0 px-[22px] pt-[18px] pb-6">
          <h3 className={heading}>Descrição</h3>
          {task.description ? (
            <Markdown text={task.description} className="mb-5" />
          ) : (
            <p className="mb-5 text-ink-soft">Sem descrição.</p>
          )}
          <TaskPullRequests task={task} />
          <h3 className={heading}>Histórico</h3>
          <TaskHistory number={task.number} />
        </div>
        <aside className="min-w-0 border-line bg-background px-5 pt-[18px] pb-6 max-md:order-first max-md:border-b md:border-l">
          <TaskActions task={task} />
          <TaskFacts task={task} />
        </aside>
      </div>
    </>
  );
}
