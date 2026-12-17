import { PersonAvatar } from "@/components/common/person-avatar";
import { TitledPanel } from "@/components/ui/panel";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { ProjectAnalysis } from "@/types/api";

interface ProjectPeopleProps {
  people: ProjectAnalysis["people"];
  selectedId: string | undefined;
  onSelect: (personId: string | undefined) => void;
}

/** Quem tem tarefa no projeto. Clicar filtra as tarefas (TEL-46). */
export function ProjectPeople({
  people,
  selectedId,
  onSelect,
}: ProjectPeopleProps) {
  const active = people.filter(
    ({ deliveredTasks, pendingTasks }) => deliveredTasks + pendingTasks > 0,
  );

  return (
    <TitledPanel title="Quem está no projeto">
      {!active.length && (
        <p className="text-ink-soft">Ninguém tem tarefa aqui ainda.</p>
      )}
      <div className="-mx-2 max-h-[230px] overflow-y-auto">
        {active.map(({ person, deliveredTasks, pendingTasks }) => {
          const total = deliveredTasks + pendingTasks;
          const selected = person.id === selectedId;
          return (
            <button
              key={person.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(selected ? undefined : person.id)}
              className="grid w-full cursor-pointer grid-cols-[34px_minmax(70px,110px)_minmax(40px,1fr)_auto] items-center gap-[11px] rounded-[10px] px-2 py-1.5 text-left outline-none hover:bg-panel-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-light aria-pressed:bg-panel-2"
            >
              <PersonAvatar
                person={person}
                className={cn(selected && "ring-2 ring-brand")}
              />
              <span className="wrap-anywhere">{person.name}</span>
              <Progress
                value={(deliveredTasks / total) * 100}
                label={`Entregue por ${person.name}`}
                className="bg-line"
              />
              <span className="text-ink-soft tabular-nums">
                {deliveredTasks} de {total}
              </span>
            </button>
          );
        })}
      </div>
    </TitledPanel>
  );
}
