import { slugify } from "@/utils/text";

interface BranchParts {
  layer: string | null;
  name: string;
  number: number;
}

/** Camada, nome da tarefa e ID, nessa ordem (BRA-12). */
export function branchName({ layer, name, number }: BranchParts) {
  return [layer ?? "", name, String(number)]
    .map(slugify)
    .filter(Boolean)
    .join("-");
}

export const branchCommand = (name: string) => `git checkout -b ${name}`;
