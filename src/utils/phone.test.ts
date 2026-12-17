import { describe, expect, it } from "vitest";

import { formatPhone } from "./phone";

describe("formatPhone", () => {
  it.each([
    ["", ""],
    ["11", "11"],
    ["119", "(11) 9"],
    ["1133334444", "(11) 3333-4444"],
    ["11900001234", "(11) 90000-1234"],
    ["(11) 90000-12345", "(11) 90000-1234"],
  ])("escreve %s como %s", (value, expected) => {
    expect(formatPhone(value)).toBe(expected);
  });
});
