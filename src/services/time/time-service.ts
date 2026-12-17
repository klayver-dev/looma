import { apiClient } from "@/services/api/api-client";
import type { TimeRow, TimeSummary } from "@/types/api";
import type { Page } from "@/types/pagination";
import type { TimeFilters, TimeTasksQuery } from "@/types/time-filters";

export const timeService = {
  /** O dev recebe só o próprio tempo (TMP-13). */
  async summary(filters: TimeFilters): Promise<TimeSummary> {
    const { data } = await apiClient.get<TimeSummary>("/time/summary", {
      params: filters,
    });
    return data;
  },

  async tasks(query: TimeTasksQuery): Promise<Page<TimeRow>> {
    const { data } = await apiClient.get<Page<TimeRow>>("/time/tasks", {
      params: query,
    });
    return data;
  },

  /** Planilha com os filtros atuais e todas as páginas (VIS-14). */
  async exportSheet(query: TimeTasksQuery): Promise<Blob> {
    const { data } = await apiClient.get<Blob>("/time/tasks/export", {
      params: { ...query, page: undefined, pageSize: undefined },
      responseType: "blob",
    });
    return data;
  },
};
