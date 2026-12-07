import { describe, expect, it } from "vitest";
import { summarizeProjectUsage } from "./project-questions";

describe("summarizeProjectUsage", () => {
  it("extracts scale and duration from the example shown in the application form", () => {
    expect(summarizeProjectUsage({ users: "12 osób z zespołu obsługi przez 3 miesiące" })).toEqual({
      scale: "12 osób",
      period: "3 miesiące",
    });
  });

  it("preserves structured values on older applications", () => {
    expect(
      summarizeProjectUsage({
        users: "12 osób przez 3 miesiące",
        scale: "8",
        period: "2 tygodnie",
      }),
    ).toEqual({ scale: "8", period: "2 tygodnie" });
  });

  it("does not pick one value when multiple groups and durations are described", () => {
    expect(
      summarizeProjectUsage({ users: "12 osób przez 3 miesiące i 5 osób przez 2 dni" }),
    ).toEqual({
      scale: undefined,
      period: undefined,
    });
  });
});
