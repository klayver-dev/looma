"use client";

import { useQuery } from "@tanstack/react-query";

import { dashboardKeys } from "@/hooks/dashboard/dashboard-query-keys";
import { dashboardService } from "@/services/dashboard/dashboard-service";

export function useDashboard() {
  return useQuery({
    queryKey: dashboardKeys.all,
    queryFn: dashboardService.get,
  });
}
