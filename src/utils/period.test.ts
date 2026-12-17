import { describe, expect, it } from "vitest";

import { parseDay, periodRange } from "./period";

const today = "2026-12-17";

describe("periodRange", () => {
  it.each([
    ["tudo", { from: null, to: today }],
    ["mes", { from: "2026-12-01", to: today }],
    ["semana", { from: "2026-12-14", to: today }],
  ] as const)("calcula %s e ignora as datas", (kind, expected) => {
    expect(periodRange(kind, today, "2026-01-01", "2026-01-02")).toEqual(
      expected,
    );
  });

  it("usa as datas escolhidas, e sem a última vai até hoje", () => {
    expect(periodRange("datas", today, "2026-11-01", "2026-11-30")).toEqual({
      from: "2026-11-01",
      to: "2026-11-30",
    });
    expect(periodRange("datas", today, null, null)).toEqual({
      from: null,
      to: today,
    });
  });
});

describe("parseDay", () => {
  it.each([null, "", "ontem", "2026-13-40"])("ignora %j", (text) => {
    expect(parseDay(text)).toBeNull();
  });
});
