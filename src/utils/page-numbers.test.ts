import { describe, expect, it } from "vitest";

import { pageNumbers } from "./page-numbers";

describe("pageNumbers", () => {
  it.each([
    [1, 1, [1]],
    [2, 3, [1, 2, 3]],
    [1, 9, [1, 2, 3, 4, 5]],
    [5, 9, [3, 4, 5, 6, 7]],
    [9, 9, [5, 6, 7, 8, 9]],
  ])("na página %i de %i mostra %j", (page, total, expected) => {
    expect(pageNumbers(page, total)).toEqual(expected);
  });
});
