"use client";

import { useRouter } from "next/navigation";

import { LoadError } from "@/components/common/load-error";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/contexts/session-context";
import type { useNotifications } from "@/hooks/notifications/use-notifications-queries";
import { useOpenTask } from "@/hooks/tasks/use-open-task";
import { ROUTES } from "@/lib/routes";
import type { AppNotification } from "@/types/api";
import { formatDayMonth, formatTime, toDay } from "@/utils/dates";

interface NotificationListProps {
  query: ReturnType<typeof useNotifications>;
  onClose: () => void;
}

/** Avisos da pessoa. Clicar abre a tarefa, ou o Time quando é de convite. */
export function NotificationList({ query, onClose }: NotificationListProps) {
  const router = useRouter();
  const { isAdmin } = useSession();
  const { setOpenTask } = useOpenTask();
  const { data, error, refetch, hasNextPage, fetchNextPage } = query;

  if (error && !data)
    return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!data)
    return (
      <div
        role="status"
        aria-label="Carregando os avisos"
        className="flex flex-col gap-2 p-2.5"
      >
        <Skeleton className="h-9" />
        <Skeleton className="h-9" />
      </div>
    );

  const items = data.pages.flatMap((page) => page.items);
  if (!items.length)
    return <p className="p-2.5 text-ink-soft">Nenhum aviso novo.</p>;

  const open = ({ task, kind }: AppNotification) => {
    onClose();
    if (task) setOpenTask(task.number);
    else if (isAdmin && kind.startsWith("invitation")) router.push(ROUTES.team);
  };

  return (
    <div className="max-h-[min(420px,70vh)] overflow-y-auto">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => open(item)}
          className="flex w-full cursor-pointer gap-2.5 rounded-lg px-2.5 py-[9px] text-left outline-none hover:bg-panel-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-light"
        >
          <span className="min-w-0 flex-1">
            <span className="block wrap-anywhere">{item.message}</span>
            <span className="block text-[13px] text-ink-soft tabular-nums">
              {item.task && `#${item.task.number} · `}
              <Moment iso={item.createdAt} />
            </span>
          </span>
          {!item.seen && (
            <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand">
              <span className="sr-only">Novo</span>
            </span>
          )}
        </button>
      ))}
      {hasNextPage && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full"
          disabled={query.isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          Mostrar mais
        </Button>
      )}
    </div>
  );
}

function Moment({ iso }: { iso: string }) {
  const day = toDay(iso);
  return (
    <time dateTime={iso}>
      {day !== toDay(new Date()) && `${formatDayMonth(day)}, `}
      {formatTime(iso)}
    </time>
  );
}
