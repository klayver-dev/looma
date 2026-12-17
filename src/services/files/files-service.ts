import { apiClient } from "@/services/api/api-client";

export const filesService = {
  /** A imagem exige sessão, então vem pela API e não direto na página. */
  async image(id: string): Promise<Blob> {
    const { data } = await apiClient.get<Blob>(`/files/${id}`, {
      responseType: "blob",
    });
    return data;
  },
};
