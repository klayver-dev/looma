"use client";

import { usePathname } from "next/navigation";

import { AppNotice } from "@/components/common/app-notice";
import { IosInstallSteps } from "@/components/common/ios-install-steps";
import { Button } from "@/components/ui/button";
import { useInstallPrompt } from "@/hooks/use-install-prompt";
import { ROUTES } from "@/lib/routes";

export function InstallNotice() {
  const { invited } = useInstallPrompt();
  return invited ? <InstallInvitation /> : null;
}

/** Separado porque o endereço só pode ser lido no navegador, depois do build. */
function InstallInvitation() {
  const { mode, install, dismiss } = useInstallPrompt();
  const pathname = usePathname();

  // A seção Instalar já mostra a mesma coisa.
  if (pathname === ROUTES.settingsInstall) return null;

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
        <IosInstallSteps />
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
