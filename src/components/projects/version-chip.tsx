import { Chip } from "@/components/ui/chip";

/** Situação da versão do projeto. */
export function VersionChip({ released }: { released: boolean }) {
  return released ? (
    <Chip color="green">Lançada</Chip>
  ) : (
    <Chip color="blue">Em andamento</Chip>
  );
}
