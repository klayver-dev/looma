"use client";

import { useQuery } from "@tanstack/react-query";

import { filesKeys } from "@/hooks/files/files-query-keys";
import { filesService } from "@/services/files/files-service";
import { readDataUrl } from "@/utils/read-data-url";

/** Imagem enviada por alguém do time, pronta para o `src`. */
export function useImage(id: string) {
  return useQuery({
    queryKey: filesKeys.image(id),
    queryFn: async () => readDataUrl(await filesService.image(id)),
    // O arquivo de um endereço nunca muda.
    staleTime: Infinity,
  });
}
