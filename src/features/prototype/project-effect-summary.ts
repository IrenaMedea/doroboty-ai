const amount = String.raw`\d+(?:[.,]\d+)?`;
const unitPattern = String.raw`%|p\.p\.|minut\p{L}*|min\.?|sekund\p{L}*|godzin\p{L}*|godz\.?|dni|dzień|zł`;
const range = new RegExp(
  String.raw`\bz\s+(${amount})(?:\s*(${unitPattern}))?\s+do\s+(${amount})\s*(${unitPattern})(?!\p{L})`,
  "iu",
);

function shortUnit(unit: string) {
  if (/^min/iu.test(unit)) return "min";
  if (/^sekund/iu.test(unit)) return "s";
  if (/^godz/iu.test(unit)) return "godz.";
  return unit;
}

export function summarizeProjectEffect(effect?: string) {
  if (!effect?.trim()) return undefined;

  const change = range.exec(effect);
  if (change) {
    const [, before, beforeUnit, after, afterUnit] = change;
    const firstUnit = beforeUnit ? shortUnit(beforeUnit) : undefined;
    const lastUnit = shortUnit(afterUnit);
    const format = (value: string, unit: string) => `${value}${unit === "%" ? "" : " "}${unit}`;
    const baseline = firstUnit && firstUnit !== lastUnit ? format(before, firstUnit) : before;
    return `${baseline} → ${format(after, lastUnit)}`;
  }

  const metrics = [
    [/czas\p{L}*\s+pierwszej\s+odpowiedzi/iu, "czasu pierwszej odp."],
    [/czas\p{L}*\s+odpowiedzi/iu, "czasu odp."],
    [/czas\p{L}*\s+obsługi/iu, "czasu obsługi"],
    [/czas\p{L}*\s+oczekiwania/iu, "czasu oczekiwania"],
    [/(?:liczb\p{L}*|odset\p{L}*)\s+(?:błęd\p{L}*|pomył\p{L}*)/iu, "błędów"],
    [/koszt\p{L}*/iu, "kosztów"],
    [/konwersj\p{L}*/iu, "konwersji"],
    [/sprzedaż\p{L}*/iu, "sprzedaży"],
  ] as const;
  const percentages = [...effect.matchAll(/([+−-]?\d+(?:[.,]\d+)?)\s*%/gu)].map((match) => {
    const [, value] = match;
    const beforeText = effect.slice(0, match.index);
    const isApproximate = /\bok\.\s*$/iu.test(beforeText);
    const before =
      beforeText
        .replace(/\bok\.\s*$/iu, "")
        .split(/[;.!?\n]/u)
        .at(-1) ?? "";
    const after = effect.slice(match.index + match[0].length).split(/[;.!?\n]/u)[0];
    const context = `${before} ${after}`;
    const metric = /^[\s]*(?:czasu|liczby|kosztów|konwersji|sprzedaży)/iu.test(after)
      ? metrics.find(([pattern]) => pattern.test(after))
      : metrics.find(([pattern]) => pattern.test(before));
    const directions = [
      /(?:spad|skróc|zmniejsz|obniż)\p{L}*/iu.test(context) && "−",
      /(?:wzr[oó]s|zwiększ|wydłuż|podwyż)\p{L}*/iu.test(context) && "+",
    ].filter(Boolean);
    const explicitSign = /^[+−-]/u.test(value);
    const sign = !explicitSign && directions.length === 1 ? directions[0] : "";
    return {
      value: `${isApproximate ? "ok. " : ""}${sign}${value.replace(/^-/, "−")}%`,
      metric: metric?.[1],
      hasDirection: explicitSign || Boolean(sign),
    };
  });
  const result =
    percentages.find(({ metric, hasDirection }) => metric && hasDirection) ??
    percentages.find(({ metric }) => metric) ??
    percentages[0];
  if (result) {
    if (result.metric && result.hasDirection) return `${result.value} ${result.metric}`;
    if (result.metric) return `${result.value} ${result.metric} · kierunek niepodany`;
    return `${result.value} · ${result.hasDirection ? "wskaźnik niepodany" : "brak kontekstu"}`;
  }

  return "Efekt opisany";
}
