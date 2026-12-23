import type { TaskType } from "@/types/api";

const STANDARD = ["Contexto", "O que fazer", "Como validar"];

/** Os rótulos de cada tipo (TAR-07). Ajuste é texto livre (TAR-25). */
const LABELS: Record<TaskType, readonly string[]> = {
  feature: STANDARD,
  improvement: STANDARD,
  bug: ["Onde", "O que acontece", "O que deveria acontecer", "Como reproduzir"],
  adjustment: [],
};

export const descriptionTemplate = (type: TaskType) =>
  LABELS[type].map((label) => `${label}: `).join("\n\n");

const positionOf = (text: string, label: string) =>
  text.search(new RegExp(`^${label}:`, "m"));

/** Separa o texto que vem antes dos rótulos e o de cada um, na ordem em que aparecem. */
function splitDescription(type: TaskType, text: string) {
  const labels = LABELS[type];
  const matches = labels.length
    ? [...text.matchAll(new RegExp(`^(${labels.join("|")}):`, "gm"))]
    : [];
  return {
    intro: text.slice(0, matches[0]?.index).trim(),
    sections: matches.map((match, index) => ({
      label: match[1],
      content: text
        .slice(match.index + match[0].length, matches[index + 1]?.index)
        .trim(),
    })),
  };
}

/** Rótulos apagados ou ainda sem texto (TAR-08 e TAR-10). */
export function missingLabels(type: TaskType, text: string): string[] {
  const filled = splitDescription(type, text)
    .sections.filter(({ content }) => content)
    .map(({ label }) => label);
  return LABELS[type].filter((label) => !filled.includes(label));
}

/** Devolve o rótulo apagado ao lugar dele, sem mexer no resto (TAR-23 e TAR-24). */
export function restoreLabels(type: TaskType, text: string): string {
  const labels = LABELS[type];
  if (!text.trim()) return descriptionTemplate(type);

  return labels.reduce((result, label, index) => {
    if (positionOf(result, label) >= 0) return result;

    const next = labels
      .slice(index + 1)
      .map((other) => positionOf(result, other))
      .find((position) => position >= 0);

    if (index === 0) return `${label}: ${next === 0 ? "\n\n" : ""}${result}`;
    if (next !== undefined)
      return `${result.slice(0, next)}${label}: \n\n${result.slice(next)}`;
    return `${result.trimEnd()}\n\n${label}: `;
  }, text);
}

/**
 * Troca o modelo quando o tipo muda (TAR-26). Os rótulos vazios saem, e o que
 * a pessoa já escreveu fica no começo, para ela aproveitar.
 */
export function changeTemplate(
  text: string,
  from: TaskType,
  to: TaskType,
): string {
  if (LABELS[from] === LABELS[to]) return text;

  const { intro, sections } = splitDescription(from, text);
  const written = [
    intro,
    ...sections
      .filter(({ content }) => content)
      .map(({ label, content }) => `${label}: ${content}`),
  ]
    .filter(Boolean)
    .join("\n\n");

  const hasNewLabel = LABELS[to].some(
    (label) => positionOf(written, label) >= 0,
  );
  return hasNewLabel
    ? restoreLabels(to, written)
    : [written, descriptionTemplate(to)].filter(Boolean).join("\n\n");
}
