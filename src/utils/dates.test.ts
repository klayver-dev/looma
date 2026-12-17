import { describe, expect, it } from "vitest";

import {
  addDays,
  addMonths,
  formatDayName,
  formatDaysAgo,
  formatTime,
  startOfDay,
  startOfWeek,
  toDay,
} from "@/utils/dates";

describe("datas no fuso de São Paulo", () => {
  it("fecha o dia à meia-noite de São Paulo, não de UTC", () => {
    expect(toDay("2026-12-17T02:59:59Z")).toBe("2026-12-16");
    expect(toDay("2026-12-17T03:00:00Z")).toBe("2026-12-17");
    expect(toDay(startOfDay("2026-12-17"))).toBe("2026-12-17");
  });

  it("começa a semana na segunda", () => {
    expect(startOfWeek("2026-12-16")).toBe("2026-12-14");
    expect(startOfWeek("2026-12-20")).toBe("2026-12-14");
    expect(startOfWeek("2026-12-14")).toBe("2026-12-14");
  });

  it("soma dias e meses passando pelo fim do ano", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addMonths("2026-12-01", 1)).toBe("2027-01-01");
    expect(addMonths("2026-01-01", -1)).toBe("2025-12-01");
  });

  it("escreve o dia e a hora como as pessoas falam", () => {
    expect(formatDayName("2026-12-16", "2026-12-16")).toBe("Hoje");
    expect(formatDayName("2026-12-15", "2026-12-16")).toBe("Ontem");
    expect(formatDayName("2026-12-10", "2026-12-16")).toBe(
      "Quinta-feira, 10 de dezembro",
    );
    expect(formatTime("2026-12-16T20:17:00Z")).toBe("17h17");
    expect(formatDaysAgo("2026-12-13T15:00:00Z", "2026-12-16")).toBe(
      "há 3 dias",
    );
    expect(formatDaysAgo(null, "2026-12-16")).toBe("nenhuma vez");
  });
});
