"use client";

import { AppNotice } from "@/components/common/app-notice";
import { InstallNotice } from "@/components/common/install-notice";
import { Button } from "@/components/ui/button";
import { useAppUpdate } from "@/hooks/use-app-update";

/** Mostra um aviso por vez. A atualização vem antes do convite para instalar. */
export function PwaNotices() {
  const { status, update, postpone } = useAppUpdate();

  if (status === "none") return <InstallNotice />;

  return (
    <AppNotice
      title={
        status === "ready" ? "Tem versão nova do Looma" : "O Looma foi atualizado"
      }
      actions={
        <>
          <Button className="h-11 px-4" variant="ghost" onClick={postpone}>
            Depois
          </Button>
          <Button className="h-11 px-4" onClick={update}>
            {status === "ready" ? "Atualizar" : "Recarregar"}
          </Button>
        </>
      }
    >
      A página vai recarregar. Se estiver preenchendo algo, salve antes.
    </AppNotice>
  );
}
