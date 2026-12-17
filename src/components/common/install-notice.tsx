"use client";

import { ShareIcon } from "lucide-react";

import { AppNotice } from "@/components/common/app-notice";
import { Button } from "@/components/ui/button";
import { useInstallPrompt } from "@/hooks/use-install-prompt";

export function InstallNotice() {
  const { mode, install, dismiss } = useInstallPrompt();

  if (mode === "hidden") return null;

  if (mode === "ios") {
    return (
      <AppNotice
        title="Instale o Looma no seu aparelho"
        actions={
          <Button className="h-11 px-4" variant="outline" onClick={dismiss}>
            Entendi
          </Button>
        }
      >
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            Toque em Compartilhar{" "}
            <ShareIcon className="inline size-4 align-text-bottom" aria-hidden />
            . Se não aparecer, abra antes o menu •••.
          </li>
          <li>Escolha &quot;Adicionar à Tela de Início&quot;.</li>
          <li>Toque em Adicionar.</li>
        </ol>
      </AppNotice>
    );
  }

  return (
    <AppNotice
      title="Instale o Looma"
      actions={
        <>
          <Button className="h-11 px-4" variant="ghost" onClick={dismiss}>
            Agora não
          </Button>
          <Button className="h-11 px-4" onClick={() => void install()}>
            Instalar
          </Button>
        </>
      }
    >
      Abra direto pela tela inicial, sem passar pelo navegador.
    </AppNotice>
  );
}
