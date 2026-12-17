"use client";

import { PlusIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { LoadError } from "@/components/common/load-error";
import { PersonAvatar } from "@/components/common/person-avatar";
import { DayOffModal } from "@/components/settings/day-off-modal";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { useRemoveDayOff } from "@/hooks/settings/use-settings-mutations";
import { useDaysOff } from "@/hooks/settings/use-settings-queries";
import { errorMessage } from "@/services/api/api-error";
import type { DayOff } from "@/types/api";
import { formatDay } from "@/utils/dates";

/** Dias em que o fogo não apaga (RNK-15). */
export function DaysOffSection() {
  const { data, error, refetch } = useDaysOff();
  const [adding, setAdding] = useState(false);

  return (
    <section className="mt-7 border-t border-line pt-5">
      <header className="mb-2 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Feriados e férias</h2>
          <p className="text-ink-soft">Nesses dias o fogo não apaga.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setAdding(true)}>
          <PlusIcon />
          Adicionar
        </Button>
      </header>
      {data ? (
        data.length ? (
          <ul>
            {data.map((item) => (
              <DayOffItem key={item.id} item={item} />
            ))}
          </ul>
        ) : (
          <EmptyState>Nenhum feriado ou férias.</EmptyState>
        )
      ) : error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <Skeleton className="h-[170px]" />
      )}
      {adding && <DayOffModal onClose={() => setAdding(false)} />}
    </section>
  );
}

function DayOffItem({ item }: { item: DayOff }) {
  const { id, person, reason, from, to } = item;
  const remove = useRemoveDayOff();

  return (
    <li className="flex flex-wrap items-center gap-3 border-t border-line py-[11px]">
      {person ? (
        <PersonAvatar person={person} />
      ) : (
        <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-panel-2">
          <UsersIcon aria-hidden strokeWidth={1.7} className="size-[18px]" />
        </span>
      )}
      <span className="min-w-[120px] flex-1 wrap-anywhere">
        <strong className="block font-semibold">{reason}</strong>
        <small className="block text-[13px] text-ink-soft">
          {person?.name ?? "Todo o time"}
        </small>
      </span>
      <span className="tabular-nums">
        {formatDay(from)}
        {to !== from && ` até ${formatDay(to)}`}
      </span>
      <Button
        variant="outline"
        size="sm"
        aria-label={`Remover ${reason}`}
        disabled={remove.isPending}
        onClick={() =>
          remove.mutate(id, {
            onSuccess: () => toast(`${reason}: removido.`),
            onError: (error) => toast.error(errorMessage(error)),
          })
        }
      >
        Remover
      </Button>
    </li>
  );
}
