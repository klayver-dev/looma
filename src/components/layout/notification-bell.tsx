"use client";

import { BellIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useUnseenCount } from "@/hooks/notifications/use-notifications-queries";
import { plural } from "@/utils/text";

/** Sino com a quantidade de avisos ainda não vistos (TEL-35). */
export function NotificationBell() {
  const count = useUnseenCount().data?.count ?? 0;

  return (
    <Button
      variant="outline"
      size="icon"
      className="relative"
      aria-label={
        count
          ? `Avisos, ${plural(count, "novo", "novos")}`
          : "Avisos, nenhum novo"
      }
    >
      <BellIcon strokeWidth={1.7} />
      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[11px] leading-none font-semibold text-on-brand tabular-nums">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Button>
  );
}
