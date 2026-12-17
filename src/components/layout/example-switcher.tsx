"use client";

import { FlaskConicalIcon } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogin } from "@/hooks/session/use-session-mutations";
import { USES_EXAMPLE_DATA } from "@/lib/env";
import { EXAMPLE_ACCOUNTS, EXAMPLE_PASSWORD } from "@/lib/example-accounts";

/** Troca entre admin, dev e sem time. Só existe com os dados de exemplo. */
export function ExampleSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const login = useLogin();
  if (!USES_EXAMPLE_DATA) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        title="Ver o exemplo como outra pessoa"
        aria-label="Ver o exemplo como outra pessoa"
        className="flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-[11px] rounded-[9px] border border-dashed border-line px-2.5 py-2 text-left text-ink-soft outline-none hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-light"
      >
        <FlaskConicalIcon className="size-5 shrink-0" strokeWidth={1.7} />
        {!collapsed && <span className="flex-1">Ver como</span>}
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" className="min-w-48">
        {EXAMPLE_ACCOUNTS.map(({ label, detail, email }) => (
          <DropdownMenuItem
            key={email}
            className="min-h-9 cursor-pointer px-2.5"
            onClick={() => login.mutate({ email, password: EXAMPLE_PASSWORD })}
          >
            {label}
            <span className="ml-auto text-xs text-ink-soft">{detail}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
