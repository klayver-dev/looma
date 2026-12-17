import { slugify } from "@/utils/text";

interface BranchParts {
  layer: string | null;
  name: string;
  project: string;
  number: number;
}

/** Camada, nome da tarefa, projeto e ID, nessa ordem (BRA-12). */
export function branchName({ layer, name, project, number }: BranchParts) {
  return [layer ?? "", name, project, String(number)]
    .map(slugify)
    .filter(Boolean)
    .join("-");
}

export const branchCommand = (name: string) => `git checkout -b ${name}`;
