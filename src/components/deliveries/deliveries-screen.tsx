"use client";

import { DeliveryMessage } from "@/components/deliveries/delivery-message";
import { LoadError } from "@/components/common/load-error";
import { LoadMore } from "@/components/common/load-more";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/panel";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useDeliveries,
  useDeliveryDays,
} from "@/hooks/deliveries/use-deliveries-queries";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import { useUrlState } from "@/hooks/use-url-state";
import type { Delivery } from "@/types/api";
import { formatDayName, toDay, type Day } from "@/utils/dates";

const IS_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Mural de entregas, como um canal de mensagens (TEL-68). */
export function DeliveriesScreen() {
  const [params, update] = useUrlState();
  const { setOpenTask } = useOpenTask();
  const param = params.get("dia");
  const startDay = param && IS_DAY.test(param) ? param : null;
  const {
    data,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useDeliveries(startDay);
  const knownDays = useDeliveryDays();

  if (error && !data)
    return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!data) return <DeliveriesSkeleton />;

  const deliveries = data.pages.flatMap(({ items }) => items);
  const groups = Map.groupBy(deliveries, ({ finishedAt }) => toDay(finishedAt));
  const days = [...new Set([...knownDays, ...groups.keys()])].sort().reverse();

  const backToTop = startDay && (
    <Button variant="outline" size="sm" onClick={() => update({ dia: null })}>
      Ver as mais recentes
    </Button>
  );
  if (!deliveries.length)
    return (
      <div className="flex flex-col items-start gap-3">
        {backToTop}
        <div className="w-full">
          <EmptyState>Nenhuma tarefa finalizada ainda.</EmptyState>
        </div>
      </div>
    );

  return (
    <div className="max-w-[860px]">
      {backToTop}
      {[...groups].map(([day, items]) => (
        <DaySection
          key={day}
          day={day}
          days={days}
          deliveries={items}
          onOpenTask={setOpenTask}
          onDayChange={(next) => {
            update({ dia: next === days[0] ? null : next });
            window.scrollTo({ top: 0 });
          }}
        />
      ))}
      {hasNextPage && (
        <LoadMore
          isLoading={isFetchingNextPage}
          onLoad={() => void fetchNextPage()}
        />
      )}
    </div>
  );
}

interface DaySectionProps {
  day: Day;
  days: readonly Day[];
  deliveries: readonly Delivery[];
  onDayChange: (day: Day) => void;
  onOpenTask: (number: number) => void;
}

function DaySection({
  day,
  days,
  deliveries,
  onDayChange,
  onOpenTask,
}: DaySectionProps) {
  const today = toDay(new Date());
  return (
    <section
      aria-label={formatDayName(day, today)}
      className="relative before:absolute before:inset-x-0 before:top-[19px] before:border-t before:border-line [&+&]:mt-5"
    >
      <div className="pointer-events-none sticky top-[68px] z-2 my-1.5 mb-2.5 flex justify-center">
        <Select
          aria-label="Ir para o dia"
          className="pointer-events-auto w-auto font-semibold"
          value={day}
          options={days.map((item) => ({
            value: item,
            label: formatDayName(item, today),
          }))}
          onChange={onDayChange}
        />
      </div>
      {deliveries.map((delivery) => (
        <DeliveryMessage
          key={delivery.task.number}
          delivery={delivery}
          onOpenTask={onOpenTask}
        />
      ))}
    </section>
  );
}

function DeliveriesSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando as entregas"
      className="flex max-w-[860px] flex-col gap-6"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex gap-[13px]">
          <Skeleton className="size-[42px] shrink-0 rounded-[11px]" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-14 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
