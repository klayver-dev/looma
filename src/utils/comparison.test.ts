import { describe, expect, it } from "vitest";

import { comparisonText } from "./comparison";

describe("comparisonText", () => {
  it.each([
    [10, 8, "2 a mais que no mês passado até este dia"],
    [3, 8, "5 a menos que no mês passado até este dia"],
    [4, 4, "igual ao mês passado até este dia"],
  ])("compara %i com %i", (current, previous, text) => {
    expect(comparisonText({ current, previous })).toBe(text);
  });
});
