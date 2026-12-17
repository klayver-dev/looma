"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { sessionKeys } from "@/hooks/session/session-query-keys";
import { useReplaceSession } from "@/hooks/session/use-session-mutations";
import { invitationService } from "@/services/session/invitation-service";

/** Confere de tempos em tempos: o convite pode chegar com a tela aberta. */
export function useMyInvitations(enabled: boolean) {
  return useQuery({
    queryKey: sessionKeys.invitations,
    queryFn: invitationService.listMine,
    enabled,
    refetchInterval: 30_000,
  });
}

/** Aceitar já devolve a pessoa dentro do time. */
export function useAcceptInvitation() {
  const replaceSession = useReplaceSession();
  return useMutation({
    mutationFn: invitationService.accept,
    onSuccess: replaceSession,
  });
}

export function useDeclineInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: invitationService.decline,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: sessionKeys.invitations }),
  });
}
