"use client";

import { useMutation } from "@tanstack/react-query";

import { recoveryService } from "@/services/session/recovery-service";

export const useSendRecoveryCode = () =>
  useMutation({ mutationFn: recoveryService.sendCode });

export const useVerifyRecoveryCode = () =>
  useMutation({ mutationFn: recoveryService.verifyCode });

export const useResetPassword = () =>
  useMutation({ mutationFn: recoveryService.resetPassword });
