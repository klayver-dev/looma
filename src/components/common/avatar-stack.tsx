import { PersonAvatar } from "@/components/common/person-avatar";

interface AvatarStackProps {
  people: readonly { id: string; name: string; avatarUrl: string | null }[];
  max?: number;
}

/** Fotos sobrepostas de quem participa de algo. */
export function AvatarStack({ people, max = 4 }: AvatarStackProps) {
  if (people.length === 0)
    return <span className="text-ink-soft">Ninguém ainda</span>;

  const rest = people.length - max;
  return (
    <span
      role="img"
      aria-label={people.map((person) => person.name).join(", ")}
      className="inline-flex -space-x-1.5"
    >
      {people.slice(0, max).map((person) => (
        <PersonAvatar
          key={person.id}
          person={person}
          size="sm"
          className="ring-2 ring-panel"
        />
      ))}
      {rest > 0 && (
        <span className="z-1 grid size-6 place-items-center rounded-full border border-line bg-panel-2 text-[9px] font-semibold ring-2 ring-panel">
          +{rest}
        </span>
      )}
    </span>
  );
}
