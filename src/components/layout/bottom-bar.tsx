"use client";

import { Popover } from "@base-ui/react/popover";
import { MoreHorizontalIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

import { ExampleSwitcher } from "@/components/layout/example-switcher";
import {
  ADMIN_ITEMS,
  isCurrent,
  mainItems,
  SETTINGS_ITEM,
} from "@/components/layout/navigation";
import { useNavigationCounters } from "@/components/layout/use-navigation-counters";
import { useSession } from "@/contexts/session-context";
import { cn } from "@/lib/utils";

/** Quantas telas cabem na barra. As outras ficam em Mais. */
const VISIBLE_ITEMS = 4;

const GLASS =
  "border border-ink/10 bg-panel/75 shadow-[0_10px_30px_rgb(0_0_0/0.28)] backdrop-blur-xl backdrop-saturate-150";

const tabStyle = (active: boolean) =>
  cn(
    "relative flex h-[58px] min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-full text-[11px] text-ink-soft outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand-light",
    // Só o risco reto embaixo, sem fundo nem ícone laranja (VIS-17).
    active &&
      "font-medium text-ink after:absolute after:bottom-1.5 after:h-0.5 after:w-6 after:bg-brand",
  );

/** Navegação do celular, no lugar do menu lateral. */
export function BottomBar() {
  const { isAdmin } = useSession();
  const pathname = usePathname();
  const counters = useNavigationCounters();
  const barRef = useRef<HTMLElement>(null);
  const [moreOpen, setMoreOpen] = useState(false);

  const items = mainItems(isAdmin);
  const hidden = [
    ...items.slice(VISIBLE_ITEMS),
    ...(isAdmin ? ADMIN_ITEMS : []),
    SETTINGS_ITEM,
  ];
  const closeMore = () => setMoreOpen(false);

  return (
    <nav
      ref={barRef}
      aria-label="Principal"
      className="fixed inset-x-3 bottom-[calc(10px+env(safe-area-inset-bottom))] z-40 flex gap-2 md:hidden"
    >
      <div className={cn("flex min-w-0 flex-1 rounded-full px-1.5", GLASS)}>
        {items.slice(0, VISIBLE_ITEMS).map(({ href, label, icon: Icon }) => {
          const current = isCurrent(href, pathname);
          return (
            <Link
              key={href}
              href={href}
              aria-current={current ? "page" : undefined}
              className={tabStyle(current)}
            >
              <Icon aria-hidden className="size-[21px]" strokeWidth={1.7} />
              {label}
            </Link>
          );
        })}
      </div>

      <Popover.Root open={moreOpen} onOpenChange={setMoreOpen}>
        <Popover.Trigger
          className={cn(
            tabStyle(hidden.some(({ href }) => isCurrent(href, pathname))),
            "w-[60px] flex-none",
            GLASS,
          )}
        >
          <MoreHorizontalIcon
            aria-hidden
            className="size-[21px]"
            strokeWidth={1.7}
          />
          Mais
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Backdrop className="fixed inset-0 z-30 bg-black/50 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0 md:hidden" />
          <Popover.Positioner
            anchor={barRef}
            side="top"
            sideOffset={8}
            className="z-40 w-(--anchor-width) md:hidden"
          >
            <Popover.Popup
              aria-label="Mais telas"
              className={cn(
                "max-h-(--available-height) overflow-y-auto rounded-[22px] p-2 text-ink transition-[opacity,translate] outline-none data-ending-style:translate-y-2 data-ending-style:opacity-0 data-starting-style:translate-y-2 data-starting-style:opacity-0 motion-reduce:transition-none",
                GLASS,
              )}
            >
              <ul>
                {hidden.map(({ href, label, icon: Icon, counter }) => {
                  const current = isCurrent(href, pathname);
                  const count = counter ? counters[counter] : 0;
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={closeMore}
                        aria-current={current ? "page" : undefined}
                        className="flex min-h-12 items-center gap-3.5 rounded-2xl px-3.5 text-[15px] outline-none focus-visible:outline-2 focus-visible:outline-brand-light"
                      >
                        <Icon
                          aria-hidden
                          className="size-5 text-ink-soft"
                          strokeWidth={1.7}
                        />
                        <span
                          className={cn(
                            "relative",
                            current &&
                              "font-medium after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:bg-brand",
                          )}
                        >
                          {label}
                        </span>
                        {count > 0 && (
                          <span className="ml-auto rounded-md bg-panel-2 px-[7px] text-xs leading-5 tabular-nums">
                            {count}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <ExampleSwitcher />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </nav>
  );
}
