"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { integrationsKeys } from "@/hooks/integrations/integrations-query-keys";
import { integrationsService } from "@/services/integrations/integrations-service";

/** Chaves do Claude criadas pela pessoa. */
export function useAccessKeys() {
  return useQuery({
    queryKey: integrationsKeys.accessKeys,
    queryFn: integrationsService.listKeys,
  });
}

export function useCreateAccessKey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: integrationsService.createKey,
    // A chave aparece uma vez só: não fica guardada depois que a tela fecha.
    gcTime: 0,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: integrationsKeys.accessKeys }),
  });
}

export function useRemoveAccessKey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: integrationsService.removeKey,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: integrationsKeys.accessKeys }),
  });
}
