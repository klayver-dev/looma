import { expect, test, type Page } from "@playwright/test";

const PHONE = { width: 390, height: 844 };

test.use({ viewport: PHONE, locale: "pt-BR", timezoneId: "America/Sao_Paulo" });

test.beforeEach(async ({ page }) => {
  // Os dados de exemplo são de dezembro de 2026, e o ranking abre no mês atual.
  await page.clock.setSystemTime(new Date("2026-12-16T18:00:00-03:00"));
  await page.goto("/");
});

/** Troca de pessoa pelo menu do exemplo. Cada teste começa como admin. */
async function enterAs(page: Page, person: "Admin 1" | "Dev 1") {
  await page.goto("/configuracoes");
  await page.getByRole("button", { name: "Mais" }).click();
  await page
    .getByRole("button", { name: "Ver o exemplo como outra pessoa" })
    .click();
  await page.getByRole("menuitem", { name: person }).click();
  await expect(page.getByLabel("Nome", { exact: true })).toHaveValue(person);
}

const dialog = (page: Page) => page.getByRole("dialog");

async function openTask(page: Page, number: string) {
  await page.goto(`/tarefas?tarefa=${number}`);
  await expect(dialog(page).getByText(`#${number}`, { exact: true })).toBeVisible();
}

/** Cria uma tarefa de 5 SP e devolve o número dela. */
async function createTask(page: Page, name: string, submit: string) {
  await page.goto("/tarefas");
  await page.getByRole("button", { name: "Criar tarefa" }).click();
  const form = dialog(page);
  await form.getByLabel("Tarefa", { exact: true }).fill(name);
  await form.getByLabel("Projeto").click();
  await page.getByRole("option", { name: "Loja virtual" }).click();
  await form.getByRole("combobox", { name: /^SP/ }).click();
  await page.getByRole("option", { name: /^5:/ }).click();
  await form
    .getByLabel("Descrição")
    .fill(
      "Contexto: o cliente pediu.\n\nO que fazer: criar o filtro.\n\nComo validar: usar o filtro na lista.",
    );
  await form.getByRole("button", { name: submit }).click();

  const created = page.getByText(/^Tarefa #\d+ (criada|enviada para aprovação)\.$/);
  await expect(created).toBeVisible();
  return (await created.innerText()).match(/#(\d+)/)![1];
}

test("o dev cria, o admin aprova, o dev finaliza e os pontos entram no ranking", async ({
  page,
}) => {
  await enterAs(page, "Dev 1");
  await page.goto("/ranking");
  await expect(page.getByText("14 pts")).toBeVisible();

  const number = await createTask(
    page,
    "Criar filtro por cor nos produtos",
    "Enviar para aprovação",
  );
  await openTask(page, number);
  await expect(dialog(page).getByText("Aguardando aprovação")).toBeVisible();
  await expect(dialog(page).getByRole("button", { name: "Iniciar" })).toBeHidden();
  await expect(dialog(page).getByRole("button", { name: "Aprovar" })).toBeHidden();

  await page.keyboard.press("Escape");
  await enterAs(page, "Admin 1");
  await openTask(page, number);
  await dialog(page).getByRole("button", { name: "Aprovar" }).click();
  await expect(page.getByText(`Tarefa #${number} aprovada.`)).toBeVisible();

  await page.keyboard.press("Escape");
  await enterAs(page, "Dev 1");
  await openTask(page, number);
  await dialog(page).getByRole("button", { name: "Iniciar" }).click();
  await dialog(page).getByRole("button", { name: "Finalizar" }).click();
  const finish = page.getByRole("dialog", { name: "Finalizar tarefa" });
  await finish
    .getByRole("textbox")
    .first()
    .fill("https://github.com/exemplo/loja/pull/900");
  await finish.getByRole("button", { name: "Finalizar" }).click();
  await expect(page.getByText(/\+5 no ranking\./)).toBeVisible();

  await page.goto("/ranking");
  await expect(page.getByText("19 pts")).toBeVisible();
  await page.goto("/prs");
  await expect(
    page.getByRole("link", { name: "https://github.com/exemplo/loja/pull/900" }),
  ).toBeVisible();
});

test("o admin recusa com o motivo, e o dev reenvia", async ({ page }) => {
  await enterAs(page, "Dev 1");
  const number = await createTask(
    page,
    "Criar filtro por marca nos produtos",
    "Enviar para aprovação",
  );
  await enterAs(page, "Admin 1");
  await openTask(page, number);
  await dialog(page).getByRole("button", { name: "Recusar" }).click();
  const reject = dialog(page).last();
  await reject.getByRole("textbox").fill("Falta o desenho da tela.");
  await reject.getByRole("button", { name: "Recusar" }).click();
  await expect(dialog(page).getByText("Falta o desenho da tela.", { exact: true })).toBeVisible();

  await page.keyboard.press("Escape");
  await enterAs(page, "Dev 1");
  await openTask(page, number);
  await expect(dialog(page).getByText("Falta o desenho da tela.", { exact: true })).toBeVisible();
  await dialog(page).getByRole("button", { name: "Reenviar para aprovação" }).click();
  await expect(dialog(page).getByText("Aguardando aprovação")).toBeVisible();
});

test("a tarefa criada pelo admin não precisa de aprovação", async ({ page }) => {
  const number = await createTask(
    page,
    "Criar filtro por preço nos produtos",
    "Criar tarefa",
  );
  await openTask(page, number);
  await expect(dialog(page).getByRole("button", { name: "Iniciar" })).toBeVisible();
});

test("o dev não abre as telas do admin", async ({ page }) => {
  await enterAs(page, "Dev 1");
  for (const path of [
    "/time",
    "/projetos",
    "/configuracoes/foguinho",
    "/configuracoes/status",
    "/configuracoes/integracoes",
  ]) {
    await page.goto(path);
    await expect(
      page.getByRole("heading", { name: "Página não encontrada" }),
      path,
    ).toBeVisible();
  }
});

test("o tema claro fica guardado", async ({ page }) => {
  const html = page.locator("html");
  await page.goto("/configuracoes/aparencia");
  await expect(html).toHaveClass(/\bdark\b/);
  await page.getByText("Claro", { exact: true }).click();
  await expect(html).not.toHaveClass(/\bdark\b/);
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByText("Aparência salva.")).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Aparência" })).toBeVisible();
  await expect(html).not.toHaveClass(/\bdark\b/);
});

test("nenhuma tela rola para o lado em 390 px", async ({ page }) => {
  test.slow();
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));

  const check = async (path: string) => {
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { level: 1 }), path).toBeVisible();
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow, path).toBe(0);
  };

  for (const path of [
    "/",
    "/tarefas?visao=lista",
    "/tarefas?visao=kanban",
    "/tarefas?visao=cartoes",
    "/prs",
    "/ranking",
    "/tempo",
    "/time",
    "/projetos",
    "/configuracoes",
    "/configuracoes/senha",
    "/configuracoes/aparencia",
    "/configuracoes/instalar",
    "/configuracoes/foguinho",
    "/configuracoes/status",
    "/configuracoes/integracoes",
  ]) {
    await page.goto(path);
    await check(path);
  }
  for (const list of ["/time", "/projetos"]) {
    await page.goto(list);
    await page.locator(`main a[href^="${list}/"]`).first().click();
    await page.waitForURL(`**${list}/*`);
    await check(`${list}/[id]`);
  }
  expect(problems).toEqual([]);
});

test("outro site não consegue abrir o Looma em um quadro", async ({ request }) => {
  for (const path of ["/", "/entrar"]) {
    const headers = (await request.get(path)).headers();
    expect(headers["x-frame-options"], path).toBe("DENY");
    expect(headers["content-security-policy"], path).toBe("frame-ancestors 'none'");
  }
});
