"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { clientsKeys } from "@/hooks/clients/clients-query-keys";
import { clientsService } from "@/services/clients/clients-service";

export function useCreateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: clientsService.create,
    // Espera a lista nova, porque o cliente criado já fica escolhido nela.
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: clientsKeys.all }),
  });
}
