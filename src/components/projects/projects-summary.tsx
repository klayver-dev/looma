"use client";

import { CheckCheckIcon, ClockIcon, FolderIcon } from "lucide-react";

import { IconMetric } from "@/components/ui/metric";
import { ProgressRing } from "@/components/ui/progress";
import { useProjects } from "@/hooks/projects/use-projects-queries";
import { useTaskCounts } from "@/hooks/tasks/use-tasks-queries";
import { deliveryTotals } from "@/utils/delivery";
import { DELIVERY_HELP } from "@/utils/help-texts";

/** Resumo geral, somando todos os projetos e versões (TEL-43). */
export function ProjectsSummary() {
  const { data: projects } = useProjects({ status: "active" });
  const { data: counts } = useTaskCounts({});
  const totals = counts && deliveryTotals(counts);

  return (
    <div className="mb-[18px] grid grid-cols-2 gap-3 @min-[900px]:grid-cols-4">
      <IconMetric
        label="Projetos"
        icon={FolderIcon}
        value={projects?.pagination.totalItems ?? "-"}
      />
      <IconMetric
        label="Tarefas pendentes"
        icon={ClockIcon}
        color="blue"
        value={totals?.pending ?? "-"}
      />
      <IconMetric
        label="Tarefas entregues"
        icon={CheckCheckIcon}
        color="green"
        value={totals?.delivered ?? "-"}
      />
      <IconMetric
        label="Entrega geral"
        help={DELIVERY_HELP}
        visual={
          <ProgressRing value={totals?.percent ?? 0} label="Entrega geral" />
        }
        value={totals ? `${totals.delivered} de ${totals.total}` : "-"}
      />
    </div>
  );
}
