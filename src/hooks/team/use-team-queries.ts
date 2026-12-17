"use client";

import { useQuery } from "@tanstack/react-query";

import { teamKeys } from "@/hooks/team/team-query-keys";
import { teamService } from "@/services/team/team-service";

/** Pessoas do time. Com `active`, deixa de fora quem já saiu. */
export function useMembers(active?: boolean) {
  return useQuery({
    queryKey: teamKeys.members(active),
    queryFn: () => teamService.listMembers(active),
    staleTime: 5 * 60_000,
  });
}

/** Quem se cadastrou e está sem time. Só o admin pode ver (ACE-05). */
export function useCandidates(search = "", enabled = true) {
  return useQuery({
    queryKey: teamKeys.candidates(search),
    queryFn: () => teamService.listCandidates(search),
    enabled,
  });
}
