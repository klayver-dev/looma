"use client";

import { useQuery } from "@tanstack/react-query";

import { sessionKeys } from "@/hooks/session/session-query-keys";
import { sessionService } from "@/services/session/session-service";

/** Quem está logado. Sem sessão, responde com o erro `UNAUTHENTICATED`. */
export function useMe() {
  return useQuery({
    queryKey: sessionKeys.me,
    queryFn: sessionService.getMe,
    staleTime: 5 * 60_000,
  });
}
