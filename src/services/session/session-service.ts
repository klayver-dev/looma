import { apiClient } from "@/services/api/api-client";
import type {
  LoginInput,
  Me,
  PasswordChangeInput,
  Preferences,
  ProfileInput,
  RegisterInput,
} from "@/types/api";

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

  async updateProfile(input: ProfileInput): Promise<Me> {
    const { data } = await apiClient.patch<Me>("/me", input);
    return data;
  },

  async saveAvatar(file: File): Promise<Me> {
    const form = new FormData();
    form.append("file", file);
    const { data } = await apiClient.put<Me>("/me/avatar", form);
    return data;
  },

  async removeAvatar(): Promise<void> {
    await apiClient.delete("/me/avatar");
  },

  /** Encerra as outras sessões da pessoa. */
  async changePassword(input: PasswordChangeInput): Promise<void> {
    await apiClient.put("/me/password", input);
  },

  async savePreferences(input: Preferences): Promise<Preferences> {
    const { data } = await apiClient.put<Preferences>("/me/preferences", input);
    return data;
  },
};
