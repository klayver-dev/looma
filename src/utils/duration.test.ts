import { describe, expect, it } from "vitest";

import { elapsedSeconds, formatDuration } from "@/utils/duration";

const HOUR = 3600;

describe("formatDuration", () => {
  it.each([
    [0, "0 min"],
    [45 * 60, "45 min"],
    [3 * HOUR, "3h"],
    [3 * HOUR + 15 * 60, "3h 15min"],
    [24 * HOUR, "1d"],
    [32 * HOUR, "1d 8h"],
  ])("%i segundos vira %s", (seconds, text) => {
    expect(formatDuration(seconds)).toBe(text);
  });
});

describe("elapsedSeconds", () => {
  const now = Date.parse("2026-12-16T20:00:00Z");

  it("soma o tempo guardado com o que está contando (TMP-10)", () => {
    const task = { timeSpentSeconds: 600, startedAt: "2026-12-16T19:00:00Z" };
    expect(elapsedSeconds(task, now)).toBe(600 + HOUR);
  });

  it("não inventa tempo para quem não pode ver (TMP-13)", () => {
    expect(
      elapsedSeconds({ timeSpentSeconds: null, startedAt: null }, now),
    ).toBeNull();
  });
});
