"use client";

import { useState } from "react";

import { LoadError } from "@/components/common/load-error";
import { ExternalLink, Markdown } from "@/components/common/markdown";
import { EditTaskButton } from "@/components/tasks/edit-task-button";
import { TaskBranch } from "@/components/tasks/task-branch";
import { TaskFacts } from "@/components/tasks/task-facts";
import { TaskHistory } from "@/components/tasks/task-history";
import { TaskTitle } from "@/components/tasks/task-title";
import { Modal, ModalBody } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import { useTask } from "@/hooks/tasks/use-tasks-queries";
import type { Task } from "@/types/api";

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
      title={task ? <TaskTitle task={task} /> : `Tarefa #${number}`}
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

const heading = "mb-2 text-[13px] font-semibold";

function TaskDetails({ task }: { task: Task }) {
  return (
    <div className="grid border-t border-line md:grid-cols-[minmax(0,1fr)_290px]">
      <div className="min-w-0 px-[22px] pt-[18px] pb-6">
        <h3 className={heading}>Descrição</h3>
        <Markdown text={task.description} className="mb-5" />
        {task.pullRequestUrls.length > 0 && (
          <>
            <h3 className={heading}>PRs</h3>
            <ul className="mb-5 flex flex-col gap-1">
              {task.pullRequestUrls.map((url) => (
                <li key={url}>
                  <ExternalLink href={url}>{url}</ExternalLink>
                </li>
              ))}
            </ul>
          </>
        )}
        <h3 className={heading}>Histórico</h3>
        <TaskHistory number={task.number} />
      </div>
      <aside className="min-w-0 border-line bg-background px-5 pt-[18px] pb-6 max-md:order-first max-md:border-b md:border-l">
        <TaskFacts task={task} />
        <TaskBranch task={task} />
        <div className="mt-4 flex flex-wrap gap-2">
          <EditTaskButton task={task} />
        </div>
      </aside>
    </div>
  );
}
