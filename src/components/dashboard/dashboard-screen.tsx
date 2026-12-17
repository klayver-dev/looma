"use client";

import { LoadError } from "@/components/common/load-error";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { DevDashboard } from "@/components/dashboard/dev-dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard } from "@/hooks/dashboard/use-dashboard-queries";

/** Primeira tela de todos (TEL-85). Quem decide o que vem é a API. */
export function DashboardScreen() {
  const { data, error, refetch } = useDashboard();

  if (error && !data)
    return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!data) return <DashboardSkeleton />;
  return data.scope === "team" ? (
    <AdminDashboard data={data} />
  ) : (
    <DevDashboard data={data} />
  );
}

function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Carregando o Dashboard">
      <Skeleton className="h-[110px] rounded-xl" />
      <div className="mt-3.5 grid gap-3.5 @min-[900px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-72 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
