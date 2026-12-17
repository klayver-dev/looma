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
