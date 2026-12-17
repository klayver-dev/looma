import { apiClient } from "@/services/api/api-client";
import type {
  RecoveryInput,
  RecoveryResetInput,
  RecoveryToken,
  RecoveryVerifyInput,
} from "@/types/api";

export const recoveryService = {
  /** A resposta é a mesma com ou sem cadastro (ACE-24). */
  async sendCode(input: RecoveryInput): Promise<void> {
    await apiClient.post("/auth/password-recovery", input);
  },

  async verifyCode(input: RecoveryVerifyInput): Promise<RecoveryToken> {
    const { data } = await apiClient.post<RecoveryToken>(
      "/auth/password-recovery/verify",
      input,
    );
    return data;
  },

  async resetPassword(input: RecoveryResetInput): Promise<void> {
    await apiClient.post("/auth/password-recovery/reset", input);
  },
};
