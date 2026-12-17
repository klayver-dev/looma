"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { LoadError } from "@/components/common/load-error";
import { AppShellSkeleton } from "@/components/layout/app-shell-skeleton";
import { BottomBar } from "@/components/layout/bottom-bar";
import { Sidebar } from "@/components/layout/sidebar";
import { TaskModal } from "@/components/tasks/task-modal";
import { SessionProvider } from "@/contexts/session-context";
import { useMe } from "@/hooks/session/use-session-queries";
import { useTheme } from "@/hooks/use-theme";
import { ROUTES } from "@/lib/routes";
import type { Theme } from "@/lib/theme/theme";
import { hasErrorCode } from "@/services/api/api-error";
import type { Me } from "@/types/api";
import type { MemberMe } from "@/types/session";

/** Aplica o tema da pessoa. Fica à parte porque só vale com ela carregada. */
function SavedTheme({ theme }: { theme: Theme }) {
  useTheme(theme);
  return null;
}

const isMember = (me: Me): me is MemberMe => me.membership !== null;

/**
 * Estrutura das telas do time. Quem não entrou vai para a entrada, e quem está
 * sem time, para a espera. É só conforto: quem protege os dados é a API.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: me, error, refetch } = useMe();

  const signedOut = hasErrorCode(error, "UNAUTHENTICATED");
  const noTeam = !signedOut && me !== undefined && !isMember(me);

  useEffect(() => {
    if (signedOut) {
      // O Google devolve a falha no endereço inicial, e quem mostra é a entrada.
      const { search } = window.location;
      if (new URLSearchParams(search).has("loginError")) {
        router.replace(`${ROUTES.login}${search}`);
        return;
      }
      const path = `${pathname}${search}`;
      const query = path === "/" ? "" : `?voltar=${encodeURIComponent(path)}`;
      router.replace(`${ROUTES.login}${query}`);
    } else if (noTeam) router.replace(ROUTES.noTeam);
  }, [signedOut, noTeam, pathname, router]);

  if (signedOut || noTeam) return <AppShellSkeleton />;
  if (!me || !isMember(me)) {
    if (!error) return <AppShellSkeleton />;
    return (
      <main className="mx-auto w-full max-w-lg p-6">
        <LoadError error={error} onRetry={() => void refetch()} />
      </main>
    );
  }

  return (
    // Outra pessoa começa do zero, sem o que a anterior deixou nos formulários.
    <SessionProvider key={me.id} me={me}>
      <SavedTheme theme={me.preferences.theme} />
      <div className="flex min-h-dvh" data-density={me.preferences.tableDensity}>
        <Sidebar />
        <main className="@container flex min-w-0 flex-1 flex-col max-md:pb-[84px]">
          {children}
        </main>
        <BottomBar />
      </div>
      <TaskModal />
    </SessionProvider>
  );
}
