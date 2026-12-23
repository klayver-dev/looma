"use client";

import { useStatuses } from "@/hooks/statuses/use-statuses-queries";

/** O time só aprova as tarefas dos devs se tiver o status de aprovação (APR-10). */
export function useNeedsApproval() {
  const { data = [] } = useStatuses();
  return data.some((status) => status.function === "pending_approval");
}
