"use client";

import {
  useMutation,
  useQueryClient,
  type Query,
} from "@tanstack/react-query";

import { sessionKeys } from "@/hooks/session/session-query-keys";
import { sessionService } from "@/services/session/session-service";
import type { Me, Preferences } from "@/types/api";

const isOtherData = ({ queryKey }: Query) => queryKey[0] !== sessionKeys.me[0];

/** Troca a pessoa logada e descarta tudo o que era da anterior. */
export function useReplaceSession() {
  const queryClient = useQueryClient();
  return (me: Me) => {
    queryClient.setQueryData(sessionKeys.me, me);
    void queryClient.resetQueries({ predicate: isOtherData });
  };
}

export function useLogin() {
  const replaceSession = useReplaceSession();
  return useMutation({
    mutationFn: sessionService.login,
    onSuccess: replaceSession,
  });
}

export function useRegister() {
  const replaceSession = useReplaceSession();
  return useMutation({
    mutationFn: sessionService.register,
    onSuccess: replaceSession,
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sessionService.logout,
    onSuccess: () => {
      queryClient.removeQueries({ predicate: isOtherData });
      // Sem sessão, a proteção das telas leva para a entrada.
      return queryClient.resetQueries({ queryKey: sessionKeys.me });
    },
  });
}

/** Guarda as preferências. A tela muda na hora e volta atrás se não der certo. */
export function useSavePreferences() {
  const queryClient = useQueryClient();
  const apply = (preferences: Preferences) =>
    queryClient.setQueryData<Me>(
      sessionKeys.me,
      (me) => me && { ...me, preferences },
    );

  return useMutation({
    mutationFn: sessionService.savePreferences,
    onMutate: (preferences) => {
      const previous = queryClient.getQueryData<Me>(sessionKeys.me);
      apply(preferences);
      return previous?.preferences;
    },
    onSuccess: apply,
    onError: (_error, _input, previous) => {
      if (previous) apply(previous);
    },
  });
}