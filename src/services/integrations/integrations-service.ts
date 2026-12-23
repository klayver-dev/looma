import { apiClient } from "@/services/api/api-client";
import type { AccessKey, AccessKeyInput, NewAccessKey } from "@/types/api";

/** Chaves que ligam o Claude ao Looma (INT-01). */
export const integrationsService = {
  async listKeys(): Promise<AccessKey[]> {
    const { data } = await apiClient.get<AccessKey[]>("/me/access-keys");
    return data;
  },

  async createKey(input: AccessKeyInput): Promise<NewAccessKey> {
    const { data } = await apiClient.post<NewAccessKey>(
      "/me/access-keys",
      input,
    );
    return data;
  },

  async removeKey(keyId: string): Promise<void> {
    await apiClient.delete(`/me/access-keys/${keyId}`);
  },
};
