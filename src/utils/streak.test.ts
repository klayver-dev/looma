import { describe, expect, it } from "vitest";

import type { StreakDay } from "@/types/api";

import { streakDayState, todayText } from "./streak";

const today = "2026-12-16";
const day = (changes: Partial<StreakDay> = {}): StreakDay => ({
  day: today,
  deliveries: 0,
  counts: true,
  goalMet: false,
  ...changes,
});
const daily = { tasks: 2, period: "day" } as const;
const weekly = { tasks: 3, period: "week" } as const;

describe("todayText", () => {
  it.each([
    [day(), "Faltam 2 tarefas hoje."],
    [day({ deliveries: 1 }), "Falta 1 tarefa hoje."],
    [day({ deliveries: 2, goalMet: true }), "Meta de hoje feita."],
    [day({ counts: false }), "Hoje não conta para o fogo."],
  ])("na meta por dia, com %o", (now, text) => {
    expect(todayText([now], daily, today)).toBe(text);
  });

  it("na meta por semana, soma as entregas da semana", () => {
    const week = [day({ day: "2026-12-14", deliveries: 2 }), day()];
    expect(todayText(week, weekly, today)).toBe("Falta 1 tarefa nesta semana.");
    expect(todayText([day({ counts: false })], weekly, today)).toBe(
      "Folga: o fogo não apaga.",
    );
  });
});

describe("streakDayState", () => {
  it.each([
    [day({ goalMet: true }), "met"],
    [day(), "today"],
    [day({ day: "2026-12-15", deliveries: 1 }), "missed"],
    [day({ day: "2026-12-18" }), "future"],
    [day({ counts: false }), "off"],
    [day({ counts: false, deliveries: 1 }), "met"],
  ] as const)("%o vira %s", (item, state) => {
    expect(streakDayState(item, daily, today)).toBe(state);
  });
});
