"use client";

import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { useTaskCounts } from "@/hooks/tasks/use-tasks-queries";

/** Avisa o admin das tarefas que esperam aprovação (TEL-16). */
export function ApprovalNotice({
  onShow,
}: {
  onShow: (statusId: string) => void;
}) {
  const { data: counts } = useTaskCounts({});
  const waiting = counts?.find(
    ({ status }) => status.function === "pending_approval",
  );
  if (!waiting?.count) return null;

  return (
    <div className="mb-4">
      <Notice
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => onShow(waiting.status.id)}
          >
            Ver
          </Button>
        }
      >
        <strong className="font-semibold">{waiting.count}</strong>{" "}
        {waiting.count > 1 ? "tarefas esperam" : "tarefa espera"} sua aprovação
      </Notice>
    </div>
  );
}
