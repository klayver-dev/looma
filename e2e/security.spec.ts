import { expect, test } from "@playwright/test";

test("outro site não consegue abrir o Looma em um quadro", async ({
  request,
}) => {
  for (const path of ["/", "/entrar"]) {
    const headers = (await request.get(path)).headers();
    expect(headers["x-frame-options"], path).toBe("DENY");
    expect(headers["content-security-policy"], path).toBe(
      "frame-ancestors 'none'",
    );
  }
});

test("quem não entrou vai para o login antes de a página abrir", async ({
  request,
}) => {
  for (const path of ["/tarefas", "/projetos", "/configuracoes/senha"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(307);
    expect(response.headers()["location"], path).toContain(
      `/entrar?voltar=${encodeURIComponent(path)}`,
    );
    expect(response.headers()["cache-control"], path).toContain("no-store");
  }
  for (const path of ["/entrar", "/criar-conta"])
    expect((await request.get(path)).status(), path).toBe(200);
});