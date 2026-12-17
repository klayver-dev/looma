import { apiClient } from "@/services/api/api-client";
import type { UploadedFile } from "@/types/api";

export const filesService = {
  /** A imagem exige sessão, então vem pela API e não direto na página. */
  async image(id: string): Promise<Blob> {
    const { data } = await apiClient.get<Blob>(`/files/${id}`, {
      responseType: "blob",
    });
    return data;
  },

  async uploadImage(file: File): Promise<UploadedFile> {
    const form = new FormData();
    form.append("file", file);
    const { data } = await apiClient.post<UploadedFile>("/files/images", form);
    return data;
  },
};
