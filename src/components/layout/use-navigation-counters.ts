"use client";

import { useSession } from "@/contexts/session-context";
import { useTaskCounts } from "@/hooks/tasks/use-tasks-queries";
import { useCandidates } from "@/hooks/team/use-team-queries";

/** Os números do menu: as tarefas da pessoa para fazer e quem espera convite. */
export function useNavigationCounters() {
  const { me, isAdmin } = useSession();
  const counts = useTaskCounts({ assigneeId: me.id });
  const candidates = useCandidates("", isAdmin);

  const myTasks = (counts.data ?? [])
    .filter(({ status }) => ["todo", "in_progress"].includes(status.function))
    .reduce((total, { count }) => total + count, 0);

  return { myTasks, candidates: candidates.data?.pagination.totalItems ?? 0 };
}
