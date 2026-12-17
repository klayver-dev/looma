import { describe, expect, it } from "vitest";

import { pullRequestLinksSchema } from "./task-schema";

const check = (...urls: string[]) =>
  pullRequestLinksSchema.safeParse({ links: urls.map((url) => ({ url })) });

describe("links das PRs", () => {
  it("aceita nenhum link, campo vazio e https", () => {
    expect(check().success).toBe(true);
    expect(check("", " https://github.com/a/b/pull/1 ").success).toBe(true);
  });

  it("recusa o que não começa com https:// e aponta o campo", () => {
    const { error } = check("https://github.com/a", "http://github.com/b");
    expect(error?.issues[0]).toMatchObject({
      path: ["links", 1, "url"],
      message: "O link precisa começar com https://",
    });
  });
});
