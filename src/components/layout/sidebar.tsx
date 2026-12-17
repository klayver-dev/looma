"use client";

import { PanelLeftIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { PersonAvatar } from "@/components/common/person-avatar";
import { ExampleSwitcher } from "@/components/layout/example-switcher";
import {
  ADMIN_ITEMS,
  isCurrent,
  mainItems,
  SETTINGS_ITEM,
  type NavigationItem,
} from "@/components/layout/navigation";
import { useNavigationCounters } from "@/components/layout/use-navigation-counters";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSession } from "@/contexts/session-context";
import { useSavePreferences } from "@/hooks/session/use-session-mutations";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

interface SidebarLinkProps {
  item: NavigationItem;
  current: boolean;
  collapsed: boolean;
  count?: number;
}

function SidebarLink({ item, current, collapsed, count }: SidebarLinkProps) {
  const { href, label, icon: Icon } = item;
  const link = (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      aria-label={collapsed ? label : undefined}
      className={cn(
        "flex min-h-[38px] shrink-0 items-center gap-[11px] rounded-[9px] px-2.5 py-2 whitespace-nowrap text-ink-soft outline-none hover:bg-panel-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-light",
        // A luz do item atual: laranja, fraca, vinda da direita (VIS-05).
        current &&
          "bg-[linear-gradient(90deg,var(--panel-2)_40%,color-mix(in_srgb,var(--brand)_9%,var(--panel-2)))] font-medium text-ink shadow-[inset_-2px_0_0_var(--brand)] dark:bg-[linear-gradient(90deg,var(--panel-2)_40%,color-mix(in_srgb,var(--brand)_13%,var(--panel-2)))]",
        collapsed && "justify-center px-2",
      )}
    >
      <Icon
        aria-hidden
        strokeWidth={1.7}
        className={cn("size-5 shrink-0", current && "text-brand-light")}
      />
      {!collapsed && (
        <>
          {label}
          {Boolean(count) && (
            <span className="ml-auto rounded-md bg-panel-2 px-[7px] text-xs leading-5 text-ink tabular-nums">
              {count}
            </span>
          )}
        </>
      )}
    </Link>
  );

  if (!collapsed) return link;
  return (
    <Tooltip>
      <TooltipTrigger render={link} />
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

/** Menu lateral do computador. No celular, dá lugar à barra de baixo. */
export function Sidebar() {
  const { me, isAdmin } = useSession();
  const pathname = usePathname();
  const counters = useNavigationCounters();
  const savePreferences = useSavePreferences();

  // Configurações tem um menu próprio, então este dá espaço para ele.
  const inSettings = isCurrent(ROUTES.settings, pathname);
  const collapsed = inSettings || me.preferences.menuCollapsed;
  const toggleLabel = collapsed ? "Abrir menu" : "Recolher menu";

  const toLink = (item: NavigationItem) => (
    <SidebarLink
      key={item.href}
      item={item}
      current={isCurrent(item.href, pathname)}
      collapsed={collapsed}
      count={item.counter && counters[item.counter]}
    />
  );

  return (
    <nav
      aria-label="Principal"
      className={cn(
        "sticky top-0 flex h-dvh shrink-0 flex-col gap-[3px] overflow-x-hidden overflow-y-auto border-r border-line bg-panel px-3 py-3.5 max-md:hidden",
        collapsed ? "w-[68px]" : "w-[236px]",
      )}
    >
      <div
        className={cn(
          "mb-4 flex items-center justify-between gap-2",
          collapsed && "flex-col",
        )}
      >
        <Link
          href={ROUTES.dashboard}
          aria-label="Looma, ir para o Dashboard"
          className="flex items-center gap-[9px] rounded-md text-[19px] font-semibold outline-none focus-visible:outline-2 focus-visible:outline-brand-light"
        >
          <Image
            src="/img/logo-fundo-transparente.png"
            alt=""
            width={38}
            height={38}
            priority
          />
          {!collapsed && "Looma"}
        </Link>
        {!inSettings && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={toggleLabel}
            title={toggleLabel}
            onClick={() =>
              savePreferences.mutate({
                ...me.preferences,
                menuCollapsed: !collapsed,
              })
            }
          >
            <PanelLeftIcon strokeWidth={1.7} />
          </Button>
        )}
      </div>

      {mainItems(isAdmin).map(toLink)}
      {isAdmin && (
        <>
          {!collapsed && (
            <h3 className="mx-2.5 mt-4 mb-1 text-xs font-medium text-ink-soft">
              Administração
            </h3>
          )}
          {ADMIN_ITEMS.map(toLink)}
        </>
      )}

      <div className="mt-auto flex flex-col gap-[3px] pt-4">
        <ExampleSwitcher collapsed={collapsed} />
        {toLink(SETTINGS_ITEM)}
        <Link
          href={ROUTES.settings}
          title="Seu perfil"
          aria-label={`Seu perfil, ${me.name}`}
          className={cn(
            "mt-2 flex items-center gap-[11px] rounded-xl border border-line p-2 leading-tight outline-none hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-brand-light",
            collapsed && "justify-center border-transparent p-1",
          )}
        >
          <PersonAvatar person={me} />
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate">{me.name}</span>
              <span className="block text-xs text-ink-soft">
                {isAdmin ? "Admin" : "Dev"}
              </span>
            </span>
          )}
        </Link>
      </div>
    </nav>
  );
}
