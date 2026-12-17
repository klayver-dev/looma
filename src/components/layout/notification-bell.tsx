"use client";

import { Popover } from "@base-ui/react/popover";
import { BellIcon } from "lucide-react";
import { useState } from "react";

import { NotificationList } from "@/components/layout/notification-list";
import { Button } from "@/components/ui/button";
import {
  useMarkSeen,
  useNotifications,
  useUnseenCount,
} from "@/hooks/notifications/use-notifications-queries";
import { plural } from "@/utils/text";

/** Sino com a quantidade de avisos ainda não vistos e a lista deles (TEL-35). */
export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const count = useUnseenCount().data?.count ?? 0;
  const notifications = useNotifications(open);
  const markSeen = useMarkSeen();

  const changeOpen = async (next: boolean) => {
    setOpen(next);
    if (!next) return;
    const { data } = await notifications.refetch();
    const newest = data?.pages[0]?.items[0];
    // Um aviso que chegar depois de abrir continua contando como novo.
    if (newest && !newest.seen) markSeen.mutate(newest.createdAt);
  };

  return (
    <Popover.Root open={open} onOpenChange={(next) => void changeOpen(next)}>
      <Popover.Trigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="relative"
            aria-label={
              count
                ? `Avisos, ${plural(count, "novo", "novos")}`
                : "Avisos, nenhum novo"
            }
          />
        }
      >
        <BellIcon strokeWidth={1.7} />
        {count > 0 && (
          <span className="absolute -top-1.5 -right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[11px] leading-none font-semibold text-on-brand tabular-nums">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={8} className="z-50">
          <Popover.Popup className="w-[min(340px,calc(100vw-24px))] rounded-xl border border-line bg-panel p-1.5 text-sm text-ink shadow-lg outline-none">
            <Popover.Title className="sr-only">Avisos</Popover.Title>
            <NotificationList
              query={notifications}
              onClose={() => setOpen(false)}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
