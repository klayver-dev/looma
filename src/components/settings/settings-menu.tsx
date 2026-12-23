"use client";

import { Popover } from "@base-ui/react/popover";
import { ChevronDownIcon, LogOutIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { PersonAvatar } from "@/components/common/person-avatar";
import {
  SETTINGS_SECTIONS,
  type SettingsSection,
} from "@/components/settings/sections";
import { SearchInput } from "@/components/ui/search-input";
import { useSession } from "@/contexts/session-context";
import { useLogout } from "@/hooks/session/use-session-mutations";
import { errorMessage } from "@/services/api/api-error";
import { normalize } from "@/utils/text";

const ITEM =
  "flex min-h-[38px] w-full shrink-0 cursor-pointer items-center gap-[11px] rounded-[9px] px-2.5 py-2 text-left whitespace-nowrap text-ink-soft outline-none hover:bg-panel-2 hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-light aria-[current]:bg-panel-2 aria-[current]:font-medium aria-[current]:text-ink max-lg:min-h-11";

/** Menu próprio de Configurações, à esquerda. Em tela estreita, a lista abre pelo título (`SettingsTitle`). */
export function SettingsMenu() {
  const { me } = useSession();
  const [search, setSearch] = useState("");
  const sections = useSections().filter(({ label, keywords }) =>
    normalize(`${label} ${keywords}`).includes(normalize(search)),
  );

  return (
    <nav
      aria-label="Configurações"
      className="sticky top-0 flex h-dvh w-60 shrink-0 flex-col gap-3 overflow-auto bg-panel px-3.5 py-[18px] text-sm max-lg:hidden"
    >
      <div className="flex items-center gap-2.5 text-[13px] leading-[1.3]">
        <PersonAvatar person={me} />
        <span className="min-w-0 wrap-anywhere">
          <strong className="block text-sm font-semibold">{me.name}</strong>
          <span className="text-ink-soft">{me.email}</span>
        </span>
      </div>
      <h2 className="text-sm font-semibold">Configurações</h2>
      <SearchInput
        aria-label="Buscar em Configurações"
        placeholder="Buscar"
        value={search}
        onChange={({ target }) => setSearch(target.value)}
      />
      <SectionLinks sections={sections} />
      <div className="mt-auto">
        <LogoutButton />
      </div>
    </nav>
  );
}

/** Título da seção. Em tela estreita, ele também abre a lista das outras. */
export function SettingsTitle({ children }: { children: string }) {
  const [open, setOpen] = useState(false);
  const sections = useSections();
  const style = "text-[22px] leading-[1.2] font-semibold";

  return (
    <>
      <h1 className={`${style} max-lg:hidden`}>{children}</h1>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <h1 className={`${style} min-w-0 lg:hidden`}>
          <Popover.Trigger className="flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[9px] text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-light">
            {children}
            <span className="sr-only">, ver outras configurações</span>
            <ChevronDownIcon
              aria-hidden
              strokeWidth={1.7}
              className="size-5 shrink-0 text-ink-soft"
            />
          </Popover.Trigger>
        </h1>
        <Popover.Portal>
          <Popover.Positioner
            align="start"
            sideOffset={8}
            className="z-50 lg:hidden"
          >
            <Popover.Popup
              aria-label="Configurações"
              className="max-h-(--available-height) w-[min(260px,calc(100vw-24px))] overflow-y-auto rounded-xl border border-line bg-panel p-1.5 text-sm text-ink shadow-lg outline-none"
            >
              <SectionLinks
                sections={sections}
                onNavigate={() => setOpen(false)}
              />
              <div className="mt-1.5 border-t border-line pt-1.5">
                <LogoutButton />
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </>
  );
}

/** As seções que a pessoa pode abrir. */
function useSections() {
  const { isAdmin } = useSession();
  return SETTINGS_SECTIONS.filter(({ adminOnly }) => isAdmin || !adminOnly);
}

interface SectionLinksProps {
  sections: readonly SettingsSection[];
  onNavigate?: () => void;
}

function SectionLinks({ sections, onNavigate }: SectionLinksProps) {
  const pathname = usePathname();
  return (
    <ul className="flex flex-col gap-[3px]">
      {sections.map(({ href, label, icon: Icon }) => (
        <li key={href}>
          <Link
            href={href}
            onClick={onNavigate}
            aria-current={href === pathname ? "page" : undefined}
            className={ITEM}
          >
            <Icon aria-hidden strokeWidth={1.7} className="size-[18px]" />
            {label}
          </Link>
        </li>
      ))}
      {!sections.length && (
        <li className="px-2.5 py-2 text-ink-soft">Nada encontrado.</li>
      )}
    </ul>
  );
}

function LogoutButton() {
  const logout = useLogout();
  return (
    <button
      type="button"
      disabled={logout.isPending}
      onClick={() =>
        logout.mutate(undefined, {
          onError: (error) => toast.error(errorMessage(error)),
        })
      }
      className={ITEM}
    >
      <LogOutIcon aria-hidden strokeWidth={1.7} className="size-[18px]" />
      {logout.isPending ? "Saindo..." : "Sair"}
    </button>
  );
}
