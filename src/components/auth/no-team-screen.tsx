"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

import { LoadError } from "@/components/common/load-error";
import { ExampleSwitcher } from "@/components/layout/example-switcher";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { useLogout } from "@/hooks/session/use-session-mutations";
import { useMe } from "@/hooks/session/use-session-queries";
import {
  useAcceptInvitation,
  useDeclineInvitation,
  useMyInvitations,
} from "@/hooks/session/use-my-invitations";
import { ROUTES } from "@/lib/routes";
import { errorMessage, hasErrorCode } from "@/services/api/api-error";

/** Espera de quem ainda não está em um time, com o convite quando ele chega. */
export function NoTeamScreen() {
  const router = useRouter();
  const { data: me, error, refetch } = useMe();
  const waiting = me !== undefined && me.membership === null;
  const invitations = useMyInvitations(waiting);
  const accept = useAcceptInvitation();
  const decline = useDeclineInvitation();
  const logout = useLogout();

  const signedOut = hasErrorCode(error, "UNAUTHENTICATED");
  const inTeam = me !== undefined && me.membership !== null;

  useEffect(() => {
    if (signedOut) router.replace(ROUTES.login);
    else if (inTeam) router.replace(ROUTES.dashboard);
  }, [signedOut, inTeam, router]);

  if (error && !signedOut && !me)
    return <LoadError error={error} onRetry={() => void refetch()} />;
  if (!waiting || (invitations.isPending && !invitations.error))
    return <Skeleton className="h-28 w-full rounded-xl" />;

  const invitation = invitations.data?.[0];
  const busy = accept.isPending || decline.isPending;
  const showError = (cause: unknown) => {
    toast.error(errorMessage(cause));
    void invitations.refetch();
  };

  return (
    <>
      {invitations.error && !invitations.data ? (
        <LoadError
          error={invitations.error}
          onRetry={() => void invitations.refetch()}
        />
      ) : invitation ? (
        <Panel className="p-4" role="status">
          <h2 className="font-semibold">Seu convite chegou</h2>
          <p className="mt-1 mb-3.5 text-sm">
            O admin convidou você para o time {invitation.teamName}.
          </p>
          <div className="flex justify-end gap-2.5">
            <Button
              variant="outline"
              disabled={busy}
              onClick={() =>
                decline.mutate(invitation.id, {
                  onSuccess: () => toast("Convite recusado."),
                  onError: showError,
                })
              }
            >
              Recusar
            </Button>
            <Button
              disabled={busy}
              onClick={() =>
                accept.mutate(invitation.id, {
                  onSuccess: () => toast("Você entrou no time."),
                  onError: showError,
                })
              }
            >
              Aceitar
            </Button>
          </div>
        </Panel>
      ) : (
        <Panel className="p-4 text-center text-sm text-ink-soft">
          Nenhum convite por enquanto. Você entrou como{" "}
          <span className="font-medium break-all text-ink">{me.email}</span>.
        </Panel>
      )}
      <p className="mt-5 text-center text-sm text-ink-soft">
        Entrou com a conta errada?{" "}
        <Button
          variant="link"
          size="text"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          Sair
        </Button>
      </p>
      <div className="mt-8 empty:hidden">
        <ExampleSwitcher />
      </div>
    </>
  );
}
