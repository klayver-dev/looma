import { describe, expect, it } from "vitest";

import { timeSchema } from "./task-schema";

describe("timeSchema", () => {
  it.each([
    ["3.5", 12600],
    ["3,5", 12600],
    ["0", 0],
  ])("lê %s horas", (hours, seconds) => {
    expect(timeSchema.parse({ hours })).toEqual({ hours: seconds });
  });

  it.each(["", "-1", "abc"])("recusa %j", (hours) => {
    expect(timeSchema.safeParse({ hours }).success).toBe(false);
  });
});
