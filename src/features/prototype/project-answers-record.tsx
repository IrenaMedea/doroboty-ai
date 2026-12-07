import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ProjectAnswers } from "./model";
import { summarizeProjectEffect } from "./project-effect-summary";
import {
  describeProjectUsage,
  projectSections,
  reflectionTitle,
  summarizeProjectUsage,
} from "./project-questions";

const reviewRoles = {
  independent: ["Osoba działająca samodzielnie", "Samodzielnie"],
  lead: ["Prowadzący", "Prowadził"],
  collaborator: ["Współtwórca", "Współtworzył"],
} as const;

const legacyExampleContribution =
  "Przeprowadziłem badania z użytkownikami i poprowadziłem wdrożenie automatyzacji obsługi zgłoszeń.";
const contributionKeywords = /(badania z użytkownikami|wdrożenie automatyzacji)/giu;

function ProjectText({ value }: { value: string }) {
  return (
    <p>
      {value.split(/(\d+(?:[.,]\d+)?(?:\s*%)?)/gu).map((part, index) =>
        index % 2 ? (
          <mark className="project-keyword" key={index}>
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </p>
  );
}

export function ProjectAnswersRecord({
  project,
  employer,
  onCopyQuestions,
}: {
  project: ProjectAnswers;
  employer: boolean;
  onCopyQuestions?: (text: string) => string;
}) {
  const [copyStatus, setCopyStatus] = useState("");
  const contribution = project.contribution || "";
  const roleKey = project.role ?? (contribution === legacyExampleContribution ? "lead" : undefined);
  const role = roleKey && reviewRoles[roleKey];
  const roleDetails = [
    /badania z użytkownikami/iu.test(contribution) && "badania",
    /wdrożenie automatyzacji/iu.test(contribution) && "wdrożenie",
  ]
    .filter(Boolean)
    .join(" + ");
  const effect = project.effect || project.outcome;
  const isExampleEffect = effect === "Po wdrożeniu czas odpowiedzi skrócił się o 25%.";
  const { scale, period } = summarizeProjectUsage(project);
  const facts = [
    ["Rola", role?.[0], "Zakres odpowiedzialności"],
    ["Efekt", summarizeProjectEffect(effect), "Wynik projektu"],
    ["Skala", scale, "Ile osób korzystało?"],
    ["Okres", period, "Jak długo korzystano?"],
  ];
  const provided = facts.filter(([, value]) => Boolean(value)).length;
  const missingUsage = [
    !project.users && "grupa użytkowników",
    !scale && "liczba osób",
    !period && "okres użycia",
  ].filter(Boolean);
  const questions = [
    missingUsage.length > 0 && {
      label: "Brak danych o użyciu",
      text: `Co możesz doprecyzować: ${missingUsage.join(", ")}?`,
    },
    {
      label: effect ? "Podstawa wyniku" : "Brak opisu efektu",
      text: effect
        ? "Jak zmierzono efekt i z czym porównano wynik?"
        : "Co się zmieniło i na jakiej podstawie to oceniasz?",
    },
    !role && {
      label: "Zakres odpowiedzialności",
      text: "Za które decyzje odpowiadałaś lub odpowiadałeś osobiście?",
    },
  ].filter((question) => question !== false);

  function copyQuestions() {
    const text = questions.map(({ text }, index) => `${index + 1}. ${text}`).join("\n");
    if (onCopyQuestions) setCopyStatus(onCopyQuestions(text));
  }

  return (
    <div className={employer ? "project-review" : undefined}>
      {employer && (
        <section className="mb-6" aria-labelledby="project-facts-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 id="project-facts-heading">W skrócie</h3>
            <span className="record-caption">
              Podane informacje: {provided}/{facts.length}
            </span>
          </div>
          <dl className="project-facts">
            {facts.map(([label, value, missingLabel]) => (
              <div key={label} className="project-fact" data-missing={!value || undefined}>
                <dt className="record-caption font-semibold">{label}</dt>
                <dd className="mt-1">
                  {value ? (
                    label === "Rola" ? (
                      <>
                        <div className="text-lg font-semibold">{value}</div>
                        {roleDetails && <div className="record-caption">{roleDetails}</div>}
                      </>
                    ) : (
                      <>
                        <ProjectText value={value} />
                        {label === "Efekt" && isExampleEffect && (
                          <div className="record-caption">bez podanego źródła</div>
                        )}
                      </>
                    )
                  ) : (
                    <>
                      <strong>Brak danych</strong>
                      <div className="record-caption">{missingLabel}</div>
                    </>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <div className={employer ? "project-review-layout" : undefined}>
        <section>
          <h3>Projekt kandydata</h3>
          <dl className="grid gap-4">
            <div>
              <dt className="font-semibold">{projectSections[0].title}</dt>
              <dd>
                <ProjectText value={project.problem || "Brak opisu problemu."} />
              </dd>
            </div>
            <div>
              <dt className="flex flex-wrap items-center gap-2 font-semibold">
                {projectSections[1].title}
                {role && (
                  <Badge variant="outline" className="project-role-badge">
                    {role[1]}
                  </Badge>
                )}
              </dt>
              <dd>
                <p>
                  {(contribution || "Brak opisu wkładu.")
                    .split(contributionKeywords)
                    .map((part, index) =>
                      index % 2 ? (
                        <mark className="project-keyword" key={index}>
                          {part}
                        </mark>
                      ) : (
                        part
                      ),
                    )}
                </p>
              </dd>
            </div>
            <div>
              <dt className="font-semibold">{projectSections[2].title}</dt>
              <dd>
                <ProjectText value={describeProjectUsage(project) || "Brak opisu użycia."} />
              </dd>
            </div>
            <div>
              <dt className="font-semibold">{projectSections[3].title}</dt>
              <dd>
                <ProjectText value={effect || "Brak opisu efektu."} />
              </dd>
            </div>
            <div>
              <dt className="font-semibold">{reflectionTitle}</dt>
              <dd>
                <ProjectText
                  value={project.reflection || "Brak odpowiedzi (pytanie opcjonalne)."}
                />
              </dd>
            </div>
          </dl>
        </section>
        {employer && (
          <aside className="project-interview" aria-labelledby="project-interview-heading">
            <h3 id="project-interview-heading">Do dopytania na rozmowie</h3>
            <ol className="list-decimal space-y-3 pl-5">
              {questions.map(({ label, text }) => (
                <li key={label}>
                  <strong>{label}</strong>
                  <div>{text}</div>
                </li>
              ))}
            </ol>
            {onCopyQuestions && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={copyQuestions}
              >
                Skopiuj do notatek
              </Button>
            )}
            <div role="status" className="mt-1 text-sm">
              {copyStatus}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
