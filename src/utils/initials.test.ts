import { describe, expect, it } from "vitest";

import { initials } from "@/utils/initials";

describe("initials (TEL-73)", () => {
  it("usa a primeira letra do primeiro e do último nome", () => {
    expect(initials("Ana Maria Souza")).toBe("AS");
    expect(initials("Dev 1")).toBe("D1");
  });

  it("usa duas letras quando há um nome só", () => {
    expect(initials("  marina ")).toBe("MA");
  });

  it("não quebra com nome vazio", () => {
    expect(initials("   ")).toBe("?");
  });
});
