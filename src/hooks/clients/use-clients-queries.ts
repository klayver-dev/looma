"use client";

import { useQuery } from "@tanstack/react-query";

import { clientsKeys } from "@/hooks/clients/clients-query-keys";
import { clientsService } from "@/services/clients/clients-service";

export function useClients() {
  return useQuery({
    queryKey: clientsKeys.all,
    queryFn: clientsService.list,
    staleTime: 60_000,
  });
}
