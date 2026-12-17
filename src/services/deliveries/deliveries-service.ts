import { apiClient } from "@/services/api/api-client";
import type { Delivery, DeliveryDay } from "@/types/api";
import type { CursorPage } from "@/types/pagination";
import type { Day } from "@/utils/dates";

export const deliveriesService = {
  /** Da mais nova para a mais antiga. Com `day`, começa nesse dia. */
  async list(
    day: Day | null,
    cursor: string | null,
  ): Promise<CursorPage<Delivery>> {
    const { data } = await apiClient.get<CursorPage<Delivery>>("/deliveries", {
      params: { day: day ?? undefined, cursor: cursor ?? undefined },
    });
    return data;
  },

  /** Dias com entrega em um mês, como `2026-12`. */
  async days(month: string): Promise<DeliveryDay[]> {
    const { data } = await apiClient.get<DeliveryDay[]>("/deliveries/days", {
      params: { month },
    });
    return data;
  },
};
