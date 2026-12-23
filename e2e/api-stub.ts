import type { BrowserContext } from "@playwright/test";

const ANSWERS: Record<string, unknown> = {
  "/me": {
    id: "pessoa-de-teste",
    name: "Pessoa de teste",
    email: "pessoa@exemplo.com",
    whatsapp: null,
    avatarUrl: null,
    hasPassword: true,
    membership: { teamName: "Time", level: "dev" },
    preferences: {
      theme: "dark",
      menuCollapsed: false,
      tasksView: "list",
      tableDensity: "default",
    },
  },
  "/tasks/counts": [],
  "/notifications/unseen-count": { count: 0 },
};

/** Responde só o que a estrutura das telas pede, para os testes sem a API. */
export async function stubApi(context: BrowserContext) {
  // Sem o cookie, o servidor do site leva para a entrada antes de abrir a tela.
  await context.addCookies([
    { name: "looma_session", value: "teste", domain: "localhost", path: "/" },
  ]);
  await context.route("**/v1/**", (route) => {
    const path = new URL(route.request().url()).pathname.split("/v1")[1];
    return path in ANSWERS
      ? route.fulfill({ json: ANSWERS[path] })
      : route.fulfill({
          status: 404,
          json: { error: { code: "NOT_FOUND", message: "Fora do teste." } },
        });
  });
}
