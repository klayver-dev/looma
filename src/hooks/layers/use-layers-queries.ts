"use client";

import { useQuery } from "@tanstack/react-query";

import { layersKeys } from "@/hooks/layers/layers-query-keys";
import { layersService } from "@/services/layers/layers-service";

export function useLayers() {
  return useQuery({
    queryKey: layersKeys.all,
    queryFn: layersService.list,
    staleTime: 5 * 60_000,
  });
}
