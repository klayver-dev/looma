import { apiClient } from "@/services/api/api-client";
import type { DayOff, DayOffInput, StreakSettings } from "@/types/api";

/** Ajustes que valem para o time todo. Só o admin pode ver e mudar (CFG-12). */
export const settingsService = {
  async getStreak(): Promise<StreakSettings> {
    const { data } = await apiClient.get<StreakSettings>("/settings/streak");
    return data;
  },

  async saveStreak(input: StreakSettings): Promise<StreakSettings> {
    const { data } = await apiClient.put<StreakSettings>(
      "/settings/streak",
      input,
    );
    return data;
  },

  async listDaysOff(): Promise<DayOff[]> {
    const { data } = await apiClient.get<DayOff[]>("/settings/days-off");
    return data;
  },

  async createDayOff(input: DayOffInput): Promise<DayOff> {
    const { data } = await apiClient.post<DayOff>("/settings/days-off", input);
    return data;
  },

  async removeDayOff(dayOffId: string): Promise<void> {
    await apiClient.delete(`/settings/days-off/${dayOffId}`);
  },
};
