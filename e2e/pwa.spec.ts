import { test as base, expect, type Page } from "@playwright/test";

import { stubApi } from "./api-stub";
import { startProxy } from "./test-proxy";

const test = base.extend<{ site: Awaited<ReturnType<typeof startProxy>> }>({
  site: async ({ baseURL }, provide) => {
    const site = await startProxy(baseURL!);
    await provide(site);
    await site.close();
  },
});

test.beforeEach(({ context }) => stubApi(context));

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

/** Abre o app e espera o service worker assumir a página. */
async function openControlled(page: Page, url: string) {
  await page.goto(url);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
}

/** O navegador de teste não emite o evento de instalação, então ele é simulado. */
async function offerInstall(page: Page, outcome: "accepted" | "dismissed") {
  await page.waitForLoadState("networkidle");
  await page.evaluate((result) => {
    const event = new Event("beforeinstallprompt", { cancelable: true });
    Object.assign(event, {
      prompt: async () => {
        document.documentElement.dataset.prompted = "sim";
      },
      userChoice: Promise.resolve({ outcome: result }),
    });
    window.dispatchEvent(event);
  }, outcome);
}

const installNotice = (page: Page) =>
  page.getByRole("status", { name: "Instale o Looma", exact: true });
const iosNotice = (page: Page) =>
  page.getByRole("status", { name: "Instale o Looma no seu aparelho" });
const updateNotice = (page: Page) =>
  page.getByRole("status", { name: "Tem versão nova do Looma" });

test.describe("requisitos de instalação", () => {
  test("o Chrome considera o app instalável", async ({ page }) => {
    await page.goto("/");
    await page.waitForFunction(() => navigator.serviceWorker.ready);

    const client = await page.context().newCDPSession(page);
    const { errors, data } = await client.send("Page.getAppManifest");
    const { installabilityErrors } = await client.send(
      "Page.getInstallabilityErrors",
    );

    expect(errors).toEqual([]);
    // O navegador de teste abre em modo anônimo, onde não se instala nada.
    expect(
      installabilityErrors
        .map(({ errorId }) => errorId)
        .filter((id) => id !== "in-incognito"),
    ).toEqual([]);
    expect(JSON.parse(data!)).toMatchObject({
      name: "Looma",
      short_name: "Looma",
      display: "standalone",
      start_url: "/",
      scope: "/",
    });
  });

  test("todos os ícones e telas de abertura existem", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    const links = await page
      .locator(
        'link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="apple-touch-startup-image"]',
      )
      .evaluateAll((items) => items.map((item) => item.getAttribute("href")!));
    const manifest = await (await request.get("/manifest.webmanifest")).json();
    const icons = manifest.icons.map(({ src }: { src: string }) => src);

    expect(links).toHaveLength(13);
    expect(icons).toHaveLength(4);
    for (const url of [...links, ...icons]) {
      const response = await request.get(url);
      expect(response.status(), url).toBe(200);
      expect(response.headers()["content-type"], url).toContain("image/");
    }
  });

  test("o service worker não fica guardado em cache", async ({ request }) => {
    const response = await request.get("/sw.js");

    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toContain("no-store");
  });
});

test.describe("convite para instalar", () => {
  test("no Android só aparece quando dá para instalar", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(installNotice(page)).toBeHidden();

    await offerInstall(page, "accepted");
    await expect(installNotice(page)).toBeVisible();
    await expect(iosNotice(page)).toBeHidden();

    await page.getByRole("button", { name: "Instalar" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-prompted", "sim");
    await expect(installNotice(page)).toBeHidden();
  });

  test("dispensado, não volta na próxima visita", async ({ page }) => {
    await page.goto("/");
    await offerInstall(page, "accepted");
    await page.getByRole("button", { name: "Agora não" }).click();
    await expect(installNotice(page)).toBeHidden();

    await page.reload();
    await offerInstall(page, "accepted");
    await expect(installNotice(page)).toBeHidden();
  });

  test("some quando o app é instalado pelo menu do navegador", async ({
    page,
  }) => {
    await page.goto("/");
    await offerInstall(page, "accepted");
    await expect(installNotice(page)).toBeVisible();

    await page.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
    await expect(installNotice(page)).toBeHidden();
  });

  test("dispensado, ainda dá para instalar em Configurações", async ({
    page,
  }) => {
    await page.goto("/");
    await offerInstall(page, "accepted");
    await page.getByRole("button", { name: "Agora não" }).click();

    await page.goto("/configuracoes/instalar");
    const section = page.getByRole("group", { name: "Instalar o Looma" });
    await expect(section).toContainText("Abra o menu do navegador");

    await offerInstall(page, "accepted");
    await expect(installNotice(page)).toBeHidden();
    await section.getByRole("button", { name: "Instalar" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-prompted", "sim");
    await expect(section).toContainText("já está instalado");
  });

  test("recusado na janela do navegador, Configurações mostra outro jeito", async ({
    page,
  }) => {
    await page.goto("/configuracoes/instalar");
    await offerInstall(page, "dismissed");
    const section = page.getByRole("group", { name: "Instalar o Looma" });
    await section.getByRole("button", { name: "Instalar" }).click();
    await expect(section).toContainText("Abra o menu do navegador");
  });

  test.describe("no iPhone", () => {
    test.use({ userAgent: IPHONE });

    test("dispensado, os passos continuam em Configurações", async ({
      page,
    }) => {
      await page.goto("/");
      await page.getByRole("button", { name: "Entendi" }).click();
      await page.goto("/configuracoes/instalar");
      await expect(
        page.getByRole("group", { name: "Instalar o Looma" }),
      ).toContainText("Adicionar à Tela de Início");
      await expect(iosNotice(page)).toBeHidden();
    });

    test("mostra os passos e lembra que foi dispensado", async ({ page }) => {
      await page.goto("/");
      await expect(iosNotice(page)).toContainText("Adicionar à Tela de Início");

      await page.getByRole("button", { name: "Entendi" }).click();
      await page.reload();
      await page.waitForLoadState("networkidle");
      await expect(iosNotice(page)).toBeHidden();
    });

    test("não aparece com o app já instalado", async ({ page }) => {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, "standalone", { value: true });
      });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await expect(iosNotice(page)).toBeHidden();
    });
  });
});

test.describe("sem conexão", () => {
  test("mostra a tela offline e volta sozinho", async ({
    page,
    context,
    site,
  }) => {
    await openControlled(page, site.url);

    site.setOnline(false);
    await context.setOffline(true);
    await page.goto(`${site.url}/?aba=tarefas`);
    await expect(
      page.getByRole("heading", { name: "Você está sem conexão" }),
    ).toBeVisible();
    await expect(page).toHaveURL(/aba=tarefas/);
    // A logo e o estilo também precisam vir do cache.
    await expect
      .poll(() =>
        page
          .getByRole("img", { name: "Looma" })
          .evaluate((image: HTMLImageElement) => image.naturalWidth),
      )
      .toBeGreaterThan(0);
    await expect(page.getByRole("main")).toHaveCSS("display", "flex");

    site.setOnline(true);
    await context.setOffline(false);
    await expect(
      page.getByRole("heading", { name: "Você está sem conexão" }),
    ).toBeHidden();
    await expect(page).toHaveURL(/aba=tarefas/);
  });

  test("não guarda páginas nem dados", async ({ page, site }) => {
    await openControlled(page, site.url);
    await page.reload();
    await page.evaluate(() => fetch("/dados-privados").then((r) => r.text()));
    await page.evaluate(() =>
      fetch("/", { headers: { RSC: "1" } }).then((r) => r.text()),
    );

    const cached = await page.evaluate(async () => {
      const paths: string[] = [];
      for (const name of await caches.keys()) {
        for (const request of await (await caches.open(name)).keys()) {
          paths.push(new URL(request.url).pathname);
        }
      }
      return paths;
    });

    expect(cached).toContain("/offline");
    expect(
      cached.filter(
        (path) => !/^\/(offline$|_next\/(static\/|image$)|icons\/|img\/)/.test(path),
      ),
    ).toEqual([]);
  });
});

test.describe("atualização", () => {
  const findUpdate = (page: Page) =>
    page.evaluate(async () => {
      await (await navigator.serviceWorker.ready).update();
    });

  test("a primeira visita não fala em versão nova", async ({ page, site }) => {
    await openControlled(page, site.url);
    await page.waitForLoadState("networkidle");
    await expect(updateNotice(page)).toBeHidden();
  });

  test("só recarrega quando a pessoa aceita", async ({ page, site }) => {
    await openControlled(page, site.url);
    await page.evaluate(() => {
      document.documentElement.dataset.rascunho = "não salvo";
    });

    site.publish("2");
    await findUpdate(page);
    await expect(updateNotice(page)).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute(
      "data-rascunho",
      "não salvo",
    );

    await page.getByRole("button", { name: "Atualizar" }).click();
    await expect(page.locator("html")).not.toHaveAttribute("data-rascunho");
    await page.waitForLoadState("networkidle");
    await expect(updateNotice(page)).toBeHidden();
    expect(
      await page.evaluate(
        async () => (await navigator.serviceWorker.ready).waiting,
      ),
    ).toBeNull();
  });

  test("a outra aba avisa em vez de recarregar sozinha", async ({
    page,
    context,
    site,
  }) => {
    await openControlled(page, site.url);
    const other = await context.newPage();
    await openControlled(other, site.url);
    await other.evaluate(() => {
      document.documentElement.dataset.rascunho = "não salvo";
    });

    site.publish("2");
    await findUpdate(page);
    await page.getByRole("button", { name: "Atualizar" }).click();

    await expect(
      other.getByRole("status", { name: "O Looma foi atualizado" }),
    ).toBeVisible();
    await expect(other.locator("html")).toHaveAttribute(
      "data-rascunho",
      "não salvo",
    );
  });
});

test("funciona sem erro no console nem rolagem horizontal", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));

  for (const path of ["/configuracoes/instalar", "/offline"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow, path).toBe(0);
  }
  expect(problems).toEqual([]);
});
