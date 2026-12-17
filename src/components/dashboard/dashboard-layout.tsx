"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { Metric, MetricStrip } from "@/components/ui/metric";
import { useStatuses } from "@/hooks/statuses/use-statuses-queries";
import { ROUTES } from "@/lib/routes";
import type { DashboardCommon, StatusFunction } from "@/types/api";
import { comparisonText } from "@/utils/comparison";

interface DashboardLayoutProps {
  metrics: ReactNode;
  /** Quatro blocos, em duas colunas. */
  children: ReactNode;
}

export function DashboardLayout({ metrics, children }: DashboardLayoutProps) {
  return (
    <>
      <MetricStrip>{metrics}</MetricStrip>
      <div className="mt-3.5 grid gap-3.5 @min-[900px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {children}
      </div>
    </>
  );
}

/** Os três primeiros números, iguais para o admin e o dev. */
export function MonthMetrics({ data }: { data: DashboardCommon }) {
  return (
    <>
      <Metric
        label="Entregues no mês"
        value={data.deliveries.current}
        detail={comparisonText(data.deliveries)}
      />
      <Metric
        label="Pontos no mês"
        value={data.points.current}
        detail={comparisonText(data.points)}
      />
      <StatusMetric
        label="Em andamento"
        value={data.inProgress}
        detail={`e mais ${data.todo} a fazer`}
        statusFunction="in_progress"
      />
    </>
  );
}

interface StatusMetricProps {
  label: string;
  value: number;
  detail: string;
  statusFunction: StatusFunction;
}

/** Número que leva às tarefas daquele status. */
export function StatusMetric({
  statusFunction,
  ...metric
}: StatusMetricProps) {
  const router = useRouter();
  const { data: statuses } = useStatuses();
  const status = statuses?.find((item) => item.function === statusFunction);

  return (
    <Metric
      {...metric}
      onClick={() =>
        router.push(
          status ? `${ROUTES.tasks}?status=${status.id}` : ROUTES.tasks,
        )
      }
    />
  );
}
