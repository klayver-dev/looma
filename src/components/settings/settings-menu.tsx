"use client";

import { LogOutIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { PersonAvatar } from "@/components/common/person-avatar";
import { SETTINGS_SECTIONS } from "@/components/settings/sections";
import { SearchInput } from "@/components/ui/search-input";
import { useSession } from "@/contexts/session-context";
import { useLogout } from "@/hooks/session/use-session-mutations";
import { errorMessage } from "@/services/api/api-error";
import { normalize } from "@/utils/text";

const ITEM =
  "flex min-h-[38px] shrink-0 cursor-pointer items-center gap-[11px] rounded-[9px] px-2.5 py-2 text-left whitespace-nowrap text-ink-soft outline-none hover:bg-panel-2 hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-light aria-[current]:bg-panel-2 aria-[current]:font-medium aria-[current]:text-ink";

/** Menu próprio de Configurações. Em tela estreita, vira uma faixa no topo. */
export function SettingsMenu() {
  const { me, isAdmin } = useSession();
  const pathname = usePathname();
  const logout = useLogout();
  const [search, setSearch] = useState("");
  const menu = useRef<HTMLElement>(null);

  // Na faixa do celular, a seção aberta pode ficar fora da tela.
  useEffect(() => {
    menu.current
      ?.querySelector("[aria-current]")
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);

  const sections = SETTINGS_SECTIONS.filter(
    ({ adminOnly, label, keywords }) =>
      (isAdmin || !adminOnly) &&
      normalize(`${label} ${keywords}`).includes(normalize(search)),
  );

  return (
    <nav
      ref={menu}
      aria-label="Configurações"
      className="flex shrink-0 flex-col gap-3 overflow-auto bg-panel px-3.5 py-[18px] text-sm lg:sticky lg:top-0 lg:h-dvh lg:w-60 max-lg:flex-row max-lg:gap-1 max-lg:px-3 max-lg:py-2"
    >
      <div className="flex items-center gap-2.5 text-[13px] leading-[1.3] max-lg:hidden">
        <PersonAvatar person={me} />
        <span className="min-w-0 wrap-anywhere">
          <strong className="block text-sm font-semibold">{me.name}</strong>
          <span className="text-ink-soft">{me.email}</span>
        </span>
      </div>
      <h2 className="text-sm font-semibold max-lg:hidden">Configurações</h2>
      <div className="max-lg:hidden">
        <SearchInput
          aria-label="Buscar em Configurações"
          placeholder="Buscar"
          value={search}
          onChange={({ target }) => setSearch(target.value)}
        />
      </div>
      <ul className="flex flex-col gap-[3px] max-lg:flex-row">
        {sections.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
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
      <button
        type="button"
        disabled={logout.isPending}
        onClick={() =>
          logout.mutate(undefined, {
            onError: (error) => toast.error(errorMessage(error)),
          })
        }
        className={`${ITEM} lg:mt-auto`}
      >
        <LogOutIcon aria-hidden strokeWidth={1.7} className="size-[18px]" />
        {logout.isPending ? "Saindo..." : "Sair"}
      </button>
    </nav>
  );
}
