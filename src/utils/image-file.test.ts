import { describe, expect, it } from "vitest";

import { imageProblem } from "./image-file";

const LIMIT = 2 * 1024 * 1024;

describe("foto e logo (PRJ-12)", () => {
  it.each(["image/png", "image/jpeg", "image/webp"])("aceita %s", (type) => {
    expect(imageProblem({ type, size: LIMIT })).toBeNull();
  });

  it.each(["image/svg+xml", "image/gif", "application/pdf", ""])(
    "recusa o formato %s",
    (type) => {
      expect(imageProblem({ type, size: 10 })).toMatch("PNG, JPG ou WebP");
    },
  );

  it("aceita até 10 MB na descrição da tarefa (TAR-16)", () => {
    expect(imageProblem({ type: "image/png", size: 9e6 }, 10)).toBeNull();
    expect(imageProblem({ type: "image/png", size: 11e6 }, 10)).toMatch("10 MB");
  });

  it("recusa acima de 2 MB", () => {
    expect(imageProblem({ type: "image/png", size: LIMIT + 1 })).toBe(
      "A imagem passa de 2 MB.",
    );
  });
});
