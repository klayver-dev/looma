"use client";

import { Dot } from "@/components/ui/chip";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { useTaskCounts } from "@/hooks/tasks/use-tasks-queries";
import type { TaskFilters } from "@/types/task-filters";
import { inListOrder } from "@/utils/status-order";

interface StatusTabsProps {
  filters: TaskFilters;
  statusId: string | undefined;
  onChange: (statusId: string) => void;
}

/** Abas com a quantidade de tarefas em cada status (TEL-40). */
export function StatusTabs({ filters, statusId, onChange }: StatusTabsProps) {
  const { data: counts = [] } = useTaskCounts(filters);
  const total = counts.reduce((sum, { count }) => sum + count, 0);

  return (
    <FilterTabs
      label="Status"
      className="mb-4"
      value={statusId ?? ""}
      onChange={(next) => onChange(next === statusId ? "" : next)}
      tabs={[
        { value: "", label: "Todas", count: total },
        ...inListOrder(counts, ({ status }) => status).map(
          ({ status, count }) => ({
            value: status.id,
            label: status.name,
            count,
            icon: <Dot color={status.color} />,
          }),
        ),
      ]}
    />
  );
}
