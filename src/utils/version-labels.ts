import type { Version, VersionChanges } from "@/types/api";

/** O que muda da v2 em diante (PRJ-14). */
export const VERSION_CHANGES_LABELS: Record<VersionChanges, string> = {
  visual: "Só visual",
  features: "Só funções",
  visual_and_features: "Visual e funções",
};

/** v2 · Só visual */
export function versionName({
  number,
  changes,
}: Pick<Version, "number" | "changes">): string {
  return changes
    ? `v${number} · ${VERSION_CHANGES_LABELS[changes]}`
    : `v${number}`;
}
