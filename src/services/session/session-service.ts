import { apiClient } from "@/services/api/api-client";
import type { LoginInput, Me, Preferences, RegisterInput } from "@/types/api";

export const sessionService = {
  async getMe(): Promise<Me> {
    const { data } = await apiClient.get<Me>("/me");
    return data;
  },

  async login(input: LoginInput): Promise<Me> {
    const { data } = await apiClient.post<Me>("/auth/login", input);
    return data;
  },

  async register(input: RegisterInput): Promise<Me> {
    const { data } = await apiClient.post<Me>("/auth/register", input);
    return data;
  },

  async logout(): Promise<void> {
    await apiClient.post("/auth/logout");
  },

  async savePreferences(input: Preferences): Promise<Preferences> {
    const { data } = await apiClient.put<Preferences>("/me/preferences", input);
    return data;
  },
};
