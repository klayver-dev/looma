"use client";

import { LoadError } from "@/components/common/load-error";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTaskHistory } from "@/hooks/tasks/use-tasks-queries";
import { formatDayMonth, formatTime, toDay } from "@/utils/dates";
import { historyText } from "@/utils/history-text";

/** O que aconteceu com a tarefa, do mais novo para o mais antigo (TEL-12). */
export function TaskHistory({ number }: { number: number }) {
  const {
    data,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useTaskHistory(number);
  if (error && !data)
    return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!data) return <Skeleton className="h-5 w-48" />;

  const today = toDay(new Date());
  return (
    <>
      <ul className="text-[13px] text-ink-soft">
        {data.pages.flatMap(({ items }) =>
          items.map((event) => {
            const day = toDay(event.at);
            return (
              <li key={event.id} className="py-[3px] wrap-anywhere">
                <time dateTime={event.at} className="tabular-nums">
                  {day !== today && `${formatDayMonth(day)}, `}
                  {formatTime(event.at)}
                </time>
                {" · "}
                {historyText(event)}
              </li>
            );
          }),
        )}
      </ul>
      {hasNextPage && (
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          disabled={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          Mostrar mais
        </Button>
      )}
    </>
  );
}
