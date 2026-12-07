import type { ProjectAnswers } from "./model";

export const projectRoles = {
  independent: "Samodzielnie",
  lead: "Prowadziłem/am",
  collaborator: "Współtworzyłem/am",
} as const;

export const projectSections = [
  { title: "Od czego się zaczęło?", progressLabel: "Problem", keys: ["problem"] },
  { title: "Twoja część pracy", progressLabel: "Rola", keys: ["contribution", "role"] },
  {
    title: "Kto korzystał z rozwiązania?",
    progressLabel: "Użytkownicy",
    keys: ["users", "scale", "period"],
  },
  { title: "Jaki był efekt i skąd to wiesz?", progressLabel: "Efekt", keys: ["effect"] },
] as const;

export function hasProjectAnswer(
  project: ProjectAnswers | undefined,
  keys: readonly (keyof ProjectAnswers)[],
) {
  return keys.some((key) => Boolean(project?.[key]?.trim()));
}

export function projectAnswerCount(project?: ProjectAnswers) {
  return projectSections.filter(({ keys }) => hasProjectAnswer(project, keys)).length;
}

export const reflectionTitle = "Co zrobiłbyś/zrobiłabyś dziś inaczej?";

export function summarizeProjectUsage({ users, scale, period }: ProjectAnswers) {
  const headcounts = Array.from(
    users?.matchAll(
      /(?<![\p{L}\d.,+–-])\d+(?:[ \u00a0\u202f]\d{3})*\s+(?:osób|osoby|osoba|użytkownik(?:ów|a|cy)?)(?!\p{L})/giu,
    ) ?? [],
    ([value]) => value,
  );
  const durations = Array.from(
    users?.matchAll(
      /(?<!\p{L})(?:przez|od)\s+(\d+\s+(?:dni|dnia|tydzień|tygodni(?:e|a)?|miesiąc(?:e|a)?|miesięcy|rok|lata|lat|roku))(?!\p{L})/giu,
    ) ?? [],
    ([, value]) => value,
  );
  return {
    scale: scale?.trim() || (headcounts.length === 1 ? headcounts[0] : undefined),
    period: period?.trim() || (durations.length === 1 ? durations[0] : undefined),
  };
}

export function describeProjectUsage({ users, scale, period }: ProjectAnswers) {
  if (!scale && !period) return users;

  const audience = users?.trim().replace(/[.!?]+$/u, "");
  const details = [
    scale && (/os[oó]b|osoby|osoba/iu.test(scale) ? scale : `${scale} osób`),
    period && period.trim().replace(/[.!?]+$/u, ""),
  ].filter(Boolean);
  return audience
    ? `Użytkownicy rozwiązania to ${audience[0].toLocaleLowerCase("pl")}${audience.slice(1)} (${details.join(", ")}).`
    : `Dane o użyciu rozwiązania: ${details.join(", ")}.`;
}
