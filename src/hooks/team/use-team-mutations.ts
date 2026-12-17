"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { teamKeys } from "@/hooks/team/team-query-keys";
import { teamService } from "@/services/team/team-service";

/** Muda quem está ou não no time e atualiza as listas de pessoas. */
function useTeamAction<Input, Result>(run: (input: Input) => Promise<Result>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    // Mesmo com erro, como o convite já respondido, a lista pode ter mudado.
    onSettled: () =>
      void queryClient.invalidateQueries({ queryKey: teamKeys.all }),
  });
}

export const useInvite = () => useTeamAction(teamService.invite);

export const useCancelInvitation = () =>
  useTeamAction(teamService.cancelInvitation);

export const useRemoveCandidate = () =>
  useTeamAction(teamService.removeCandidate);
