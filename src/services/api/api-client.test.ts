import axios from "axios";
import { afterEach, describe, expect, it, vi } from "vitest";

async function loadClient(apiUrl: string) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_API_URL", apiUrl);
  return (await import("@/services/api/api-client")).apiClient;
}

afterEach(() => vi.unstubAllEnvs());

describe("cliente da API", () => {
  it("com o endereço configurado, não usa os dados de exemplo", async () => {
    const client = await loadClient("https://api.exemplo.com/v1");
    expect(client.defaults.baseURL).toBe("https://api.exemplo.com/v1");
    expect(client.defaults.adapter).toEqual(axios.defaults.adapter);
    expect(client.defaults.withCredentials).toBe(true);
  });

  it("sem o endereço, o exemplo responde no formato do contrato", async () => {
    const client = await loadClient("");
    await client.post("/auth/logout");
    await expect(client.get("/me")).rejects.toMatchObject({
      name: "ApiError",
      code: "UNAUTHENTICATED",
    });
  });
});
