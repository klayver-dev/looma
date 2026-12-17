/** Os três rótulos que toda descrição tem (TAR-07). */
export const DESCRIPTION_LABELS = [
  "Contexto",
  "O que fazer",
  "Como validar",
] as const;

type Label = (typeof DESCRIPTION_LABELS)[number];

export const DESCRIPTION_TEMPLATE = DESCRIPTION_LABELS.map(
  (label) => `${label}: `,
).join("\n\n");

const LABEL_PATTERN = new RegExp(`^(${DESCRIPTION_LABELS.join("|")}):`, "gm");

/** Separa a descrição em rótulos, na ordem em que aparecem. */
export function splitDescription(
  text: string,
): { label: Label; content: string }[] {
  const matches = [...text.matchAll(LABEL_PATTERN)];
  return matches.map((match, index) => ({
    label: match[1] as Label,
    content: text
      .slice(match.index + match[0].length, matches[index + 1]?.index)
      .trim(),
  }));
}

/** Rótulos apagados ou ainda sem texto (TAR-08 e TAR-10). */
export function missingLabels(text: string): Label[] {
  const filled = splitDescription(text)
    .filter(({ content }) => content)
    .map(({ label }) => label);
  return DESCRIPTION_LABELS.filter((label) => !filled.includes(label));
}

/** Devolve o rótulo apagado ao lugar dele, sem mexer no resto (TAR-23 e TAR-24). */
export function restoreLabels(text: string): string {
  if (!text.trim()) return DESCRIPTION_TEMPLATE;

  const positionOf = (source: string, label: Label) =>
    source.search(new RegExp(`^${label}:`, "m"));

  return DESCRIPTION_LABELS.reduce((result, label, index) => {
    if (positionOf(result, label) >= 0) return result;

    const next = DESCRIPTION_LABELS.slice(index + 1)
      .map((other) => positionOf(result, other))
      .find((position) => position >= 0);

    if (index === 0) return `${label}: ${next === 0 ? "\n\n" : ""}${result}`;
    if (next !== undefined)
      return `${result.slice(0, next)}${label}: \n\n${result.slice(next)}`;
    return `${result.trimEnd()}\n\n${label}: `;
  }, text);
}
