"use client";

import { Popover } from "@base-ui/react/popover";
import { UserIcon, XIcon } from "lucide-react";
import { useState } from "react";

import { LoadError } from "@/components/common/load-error";
import { PersonAvatar } from "@/components/common/person-avatar";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { useTaskCounts } from "@/hooks/tasks/use-tasks-queries";
import { useMembers } from "@/hooks/team/use-team-queries";
import { cn } from "@/lib/utils";
import type { TaskFilters } from "@/types/task-filters";
import { normalize } from "@/utils/text";

interface PersonFilterProps {
  filters: TaskFilters;
  onChange: (personId: string) => void;
}

/** Botão Pessoa, com a lista do time (TEL-01). */
export function PersonFilter({ filters, onChange }: PersonFilterProps) {
  const value = filters.assigneeId ?? "";
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  /** Quem foi clicado, e o filtro que a lista vai passar a ter. */
  const [pending, setPending] = useState<{ id: string; next: string } | null>(
    null,
  );
  const members = useMembers(true);
  // Quem saiu do time pode estar em um link antigo.
  const everyone = useMembers();
  const { isPlaceholderData: isLoading } = useTaskCounts(filters);

  // O painel só fecha quando as tarefas da pessoa chegam (TEL-74).
  if (pending && pending.next === value && !isLoading) {
    setPending(null);
    setOpen(false);
  }

  const selected = everyone.data?.find(({ id }) => id === value);
  const found = members.data?.filter(({ name }) =>
    normalize(name).includes(normalize(search)),
  );

  const choose = (id: string) => {
    const next = id === value ? "" : id;
    setPending({ id, next });
    onChange(next);
  };

  return (
    <div className="flex items-center gap-1">
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setSearch("");
          else setPending(null);
        }}
      >
        <Popover.Trigger
          render={
            <Button
              variant="outline"
              className={cn(
                "rounded-full",
                selected && "border-brand bg-brand/10 pl-[7px]",
              )}
            />
          }
        >
          {selected ? (
            <>
              <PersonAvatar person={selected} size="sm" />
              {selected.name}
            </>
          ) : (
            <>
              <UserIcon />
              Pessoa
            </>
          )}
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner align="start" sideOffset={8} className="z-50">
            <Popover.Popup className="w-[min(430px,calc(100vw-32px))] rounded-2xl border border-line bg-panel p-4 text-sm text-ink shadow-lg outline-none">
              <Popover.Title className="mb-[11px] text-[15px] font-semibold">
                Filtrar por pessoa
              </Popover.Title>
              <SearchInput
                aria-label="Buscar pessoa"
                placeholder="Buscar pessoa"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              {members.error && !members.data && (
                <div className="mt-3">
                  <LoadError
                    error={members.error}
                    onRetry={() => void members.refetch()}
                  />
                </div>
              )}
              {found?.length === 0 && (
                <p className="mt-3 text-ink-soft">Ninguém com esse nome.</p>
              )}
              <div className="mt-3 grid max-h-[300px] grid-cols-4 gap-1.5 overflow-y-auto max-sm:grid-cols-3">
                {found?.map((person) => {
                  const loading = pending?.id === person.id;
                  return (
                    <button
                      key={person.id}
                      type="button"
                      aria-pressed={person.id === value}
                      aria-busy={loading || undefined}
                      onClick={() => choose(person.id)}
                      className="flex min-w-0 cursor-pointer flex-col items-center gap-[9px] rounded-xl px-1 pt-3 pb-[9px] text-[13px] wrap-anywhere outline-none hover:bg-panel-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-light"
                    >
                      <span className="relative grid">
                        <PersonAvatar person={person} size="lg" />
                        {(loading || person.id === value) && (
                          <span
                            aria-hidden
                            className={cn(
                              "absolute -inset-[5px] rounded-full border-[2.5px] border-brand",
                              loading &&
                                "animate-spin border-brand/22 border-t-brand border-r-brand",
                            )}
                          />
                        )}
                      </span>
                      {person.name}
                    </button>
                  );
                })}
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      {value && (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Tirar o filtro de pessoa"
          onClick={() => onChange("")}
        >
          <XIcon />
        </Button>
      )}
    </div>
  );
}
