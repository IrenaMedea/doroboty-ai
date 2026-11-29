import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ProjectAnswers } from "./model";
import {
  hasProjectAnswer,
  projectRoles,
  projectSections,
  reflectionTitle,
} from "./project-questions";

const examples = [
  [
    "problem",
    "Jaki problem rozwiązywaliście i kogo dotyczył? Np. „Konsultanci odpowiadali na te same pytania po kilka razy dziennie, klient czekał średnio 2 dni”.",
  ],
  [
    "contribution",
    "Co zrobiłeś/aś sam/a, a co zespół? Np. „Przeprowadziłam 8 wywiadów, zaprojektowałam przepływ, wdrożenie robił zespół IT”.",
  ],
  ["effect", "Np. „Czas odpowiedzi spadł o 25%, według danych z Zendeska po 3 miesiącach”."],
] as const;

export function ProjectEditor({
  project,
  disabled,
  onChange,
}: {
  project: ProjectAnswers;
  disabled: boolean;
  onChange: (project: ProjectAnswers) => void;
}) {
  function textField([key, hint]: (typeof examples)[number], title: string) {
    const value = project[key] ?? "";
    const showHint =
      value.trim().length > 0 &&
      !/\d|\b(?:zesp[oó]\p{L}*|klien\p{L}*|konsultant\p{L}*|użytkowni\p{L}*|miesi\p{L}*|tygod\p{L}*|dni)\b/iu.test(
        value,
      );
    return (
      <div className="grid gap-2">
        <label className="font-semibold" htmlFor={`project-${key}`}>
          {title}
        </label>
        <p id={`project-${key}-example`} className="application-help">
          {hint}
        </p>
        <Textarea
          id={`project-${key}`}
          rows={3}
          maxLength={12000}
          disabled={disabled}
          value={value}
          aria-describedby={`project-${key}-example${showHint ? ` project-${key}-hint` : ""}`}
          onChange={(event) => onChange({ ...project, [key]: event.target.value })}
        />
        <p id={`project-${key}-hint`} className="application-help" aria-live="polite">
          {showHint && "Jeśli możesz, dodaj liczbę, okres lub nazwę grupy."}
        </p>
      </div>
    );
  }

  return (
    <section
      className="application-form-section grid gap-4"
      aria-labelledby="project-questions-heading"
    >
      <h3 id="project-questions-heading">Projekt (opcjonalnie)</h3>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Postęp opisu projektu">
        {projectSections.map(({ progressLabel, keys }) => {
          const answered = hasProjectAnswer(project, keys);
          return (
            <li key={progressLabel}>
              <span aria-hidden="true">{answered ? "✓" : "○"} </span>
              {progressLabel}
              <span className="sr-only">{answered ? ": uzupełniono" : ": brak odpowiedzi"}</span>
            </li>
          );
        })}
      </ul>
      {textField(examples[0], projectSections[0].title)}
      {textField(examples[1], projectSections[1].title)}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Rola w projekcie">
        {(Object.keys(projectRoles) as (keyof typeof projectRoles)[]).map((role) => (
          <Button
            key={role}
            type="button"
            size="sm"
            variant={project.role === role ? "default" : "outline"}
            className="rounded-full"
            aria-pressed={project.role === role}
            disabled={disabled}
            onClick={() => onChange({ ...project, role: project.role === role ? undefined : role })}
          >
            {projectRoles[role]}
          </Button>
        ))}
      </div>
      <div className="grid gap-2">
        <label className="font-semibold" htmlFor="project-users">
          {projectSections[2].title}
        </label>
        <p id="project-users-example" className="application-help">
          Podaj, kto korzystał, ile osób oraz od kiedy lub jak długo, jeśli wiesz. Np. „12 osób z
          zespołu obsługi przez 3 miesiące”.
        </p>
        <Textarea
          id="project-users"
          aria-describedby="project-users-example"
          rows={3}
          maxLength={600}
          disabled={disabled}
          value={project.users ?? ""}
          onChange={(event) => onChange({ ...project, users: event.target.value })}
        />
      </div>
      {project.outcome && (
        <p className="application-help">Opis użycia i efektu: {project.outcome}</p>
      )}
      {textField(examples[2], projectSections[3].title)}
      <label className="grid gap-2">
        <span className="font-semibold">{reflectionTitle} (opcjonalnie)</span>
        <Textarea
          rows={2}
          maxLength={12000}
          disabled={disabled}
          value={project.reflection ?? ""}
          onChange={(event) => onChange({ ...project, reflection: event.target.value })}
        />
      </label>
    </section>
  );
}
