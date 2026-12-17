import axios from "axios";

import { API_URL } from "@/lib/env";
import { toApiError } from "@/services/api/api-error";

export const apiClient = axios.create({
  baseURL: API_URL,
  // O login fica em cookie protegido, criado pela API.
  withCredentials: true,
  timeout: 20_000,
  // Filtro repetido vale como "ou": `type=bug&type=feature`.
  paramsSerializer: { indexes: null },
});

apiClient.interceptors.response.use(undefined, (cause: unknown) =>
  Promise.reject(toApiError(cause)),
);
