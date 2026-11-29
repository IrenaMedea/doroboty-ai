import { describe, expect, it } from "vitest";
import { summarizeProjectEffect } from "./project-effect-summary";

describe("project effect summary", () => {
  it("shows the before and after values without copying the measurement source", () => {
    expect(summarizeProjectEffect("Czas spadł z 20 do 12 minut. Dane z 3 miesięcy.")).toBe(
      "20 → 12 min",
    );
  });

  it("keeps the direction and measure for a percentage change", () => {
    expect(summarizeProjectEffect("Po wdrożeniu czas odpowiedzi skrócił się o 25%.")).toBe(
      "−25% czasu odp.",
    );
  });

  it("does not present a date or duration as a measured result", () => {
    expect(summarizeProjectEffect("Po 3 miesiącach zespół zgłosił mniej pomyłek.")).toBe(
      "Efekt opisany",
    );
  });
  it("states when the percentage has no context", () => {
    expect(summarizeProjectEffect("70%")).toBe("70% · brak kontekstu");
    expect(summarizeProjectEffect("Spadek o 70%.")).toBe("−70% · wskaźnik niepodany");
  });

  it("recognizes the metric on either side of the change", () => {
    expect(summarizeProjectEffect("Czas odpowiedzi spadł o 70%.")).toBe("−70% czasu odp.");
    expect(summarizeProjectEffect("-70% czasu odpowiedzi")).toBe("−70% czasu odp.");
    expect(summarizeProjectEffect("Konwersja wzrosła o 12%.")).toBe("+12% konwersji");
  });
  it("keeps different time units and recognizes an approximate percentage", () => {
    expect(
      summarizeProjectEffect(
        "Średni czas pierwszej odpowiedzi spadł z 2 dni do 6 godzin, czyli o ok. 70%.",
      ),
    ).toBe("2 dni → 6 godz.");
    expect(summarizeProjectEffect("Średni czas pierwszej odpowiedzi spadł o ok. 70%.")).toBe(
      "ok. −70% czasu pierwszej odp.",
    );
  });
});
