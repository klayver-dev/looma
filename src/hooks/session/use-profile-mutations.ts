"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { sessionKeys } from "@/hooks/session/session-query-keys";
import { sessionService } from "@/services/session/session-service";
import type { Me } from "@/types/api";

/** O nome e a foto aparecem em todas as telas, então tudo é buscado de novo. */
function useUpdateMe() {
  const queryClient = useQueryClient();
  return (change: (me: Me) => Me) => {
    queryClient.setQueryData<Me>(sessionKeys.me, (me) => me && change(me));
    void queryClient.invalidateQueries();
  };
}

export function useUpdateProfile() {
  const updateMe = useUpdateMe();
  return useMutation({
    mutationFn: sessionService.updateProfile,
    onSuccess: (me) => updateMe(() => me),
  });
}

export function useSaveAvatar() {
  const updateMe = useUpdateMe();
  return useMutation({
    mutationFn: sessionService.saveAvatar,
    onSuccess: (me) => updateMe(() => me),
  });
}

export function useRemoveAvatar() {
  const updateMe = useUpdateMe();
  return useMutation({
    mutationFn: sessionService.removeAvatar,
    onSuccess: () => updateMe((me) => ({ ...me, avatarUrl: null })),
  });
}

export function useChangePassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sessionService.changePassword,
    onSuccess: () =>
      queryClient.setQueryData<Me>(
        sessionKeys.me,
        (me) => me && { ...me, hasPassword: true },
      ),
  });
}
