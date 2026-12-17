import { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { afterEach, describe, expect, it, vi } from "vitest";

async function loadClient(apiUrl: string) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_API_URL", apiUrl);
  return (await import("@/services/api/api-client")).apiClient;
}

/** Faz o papel da rede e recusa com a resposta dada. */
const refuseWith =
  (status: number, data: unknown) => (config: InternalAxiosRequestConfig) =>
    Promise.reject(
      new AxiosError("recusado", undefined, config, undefined, {
        status,
        data,
        statusText: "",
        headers: {},
        config,
      }),
    );

afterEach(() => vi.unstubAllEnvs());

describe("cliente da API", () => {
  it("usa o endereço configurado e manda o cookie da sessão", async () => {
    const client = await loadClient("https://api.exemplo.com/v1");
    expect(client.defaults.baseURL).toBe("https://api.exemplo.com/v1");
    expect(client.defaults.withCredentials).toBe(true);
  });

  it("sem o endereço, procura a API no próprio site", async () => {
    const client = await loadClient("");
    expect(client.defaults.baseURL).toBe("/v1");
  });

  it("transforma a recusa da API em erro com o código do contrato", async () => {
    const client = await loadClient("");
    const error = { code: "UNAUTHENTICATED", message: "Entre.", fields: [] };
    const adapter = refuseWith(401, { error });
    await expect(client.get("/me", { adapter })).rejects.toMatchObject({
      name: "ApiError",
      ...error,
    });
  });

  it("resposta fora do contrato vira um erro genérico", async () => {
    const client = await loadClient("");
    const adapter = refuseWith(502, "<html></html>");
    await expect(client.get("/me", { adapter })).rejects.toMatchObject({
      name: "ApiError",
      code: "INTERNAL_ERROR",
    });
  });
});
