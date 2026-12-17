import axios from "axios";

import { API_URL, USES_EXAMPLE_DATA } from "@/lib/env";
import { toApiError } from "@/services/api/api-error";

export const apiClient = axios.create({
  baseURL: API_URL || "/v1",
  // O login fica em cookie protegido, criado pela API.
  withCredentials: true,
  timeout: 20_000,
  // Filtro repetido vale como "ou": `type=bug&type=feature`.
  paramsSerializer: { indexes: null },
});

// Único ponto de troca: com o endereço da API, o exemplo nem é carregado.
if (USES_EXAMPLE_DATA) {
  apiClient.defaults.adapter = async (config) => {
    const { exampleAdapter } = await import(
      "@/services/api/example/example-adapter.mock"
    );
    return exampleAdapter(config);
  };
}

apiClient.interceptors.response.use(undefined, (cause: unknown) =>
  Promise.reject(toApiError(cause)),
);
