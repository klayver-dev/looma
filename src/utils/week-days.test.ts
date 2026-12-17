import { describe, expect, it } from "vitest";

import type { StreakSettings } from "@/types/api";

import { streakSettingsText } from "./week-days";

const text = (settings: Partial<StreakSettings>) =>
  streakSettingsText({
    tasks: 1,
    period: "day",
    countingDays: ["mon", "tue", "wed", "thu", "fri"],
    ...settings,
  });

describe("resumo da meta do foguinho (RNK-10 e RNK-12)", () => {
  it("resume o padrão, de segunda a sexta", () => {
    expect(text({})).toBe("pelo menos 1 tarefa por dia, de segunda a sexta");
  });

  it("não fala dos dias na meta por semana", () => {
    expect(text({ tasks: 5, period: "week" })).toBe(
      "pelo menos 5 tarefas por semana",
    );
  });

  it("resume a semana inteira", () => {
    expect(
      text({ countingDays: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] }),
    ).toBe("pelo menos 1 tarefa por dia, todos os dias");
  });

  it("lista os outros casos na ordem da semana", () => {
    expect(text({ countingDays: ["fri", "mon"] })).toBe(
      "pelo menos 1 tarefa por dia, nos dias: segunda e sexta",
    );
    expect(text({ countingDays: ["sat"] })).toBe(
      "pelo menos 1 tarefa por dia, só no dia: sábado",
    );
  });
});
