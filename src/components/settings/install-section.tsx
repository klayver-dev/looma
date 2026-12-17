"use client";

import { CheckIcon } from "lucide-react";
import type { ReactNode } from "react";

import { IosInstallSteps } from "@/components/common/ios-install-steps";
import { SettingsRow } from "@/components/settings/settings-row";
import { Button } from "@/components/ui/button";
import { useInstallPrompt } from "@/hooks/use-install-prompt";
import type { InstallMode } from "@/lib/pwa/install-store";

/** Instala o Looma a qualquer hora, mesmo depois do "Agora não" (CFG-15). */
export function InstallSection() {
  const { mode, install } = useInstallPrompt();

  const content: Record<InstallMode, ReactNode> = {
    installed: (
      <p className="flex items-center gap-2">
        <CheckIcon aria-hidden className="size-4 text-green" />
        O Looma já está instalado neste aparelho.
      </p>
    ),
    prompt: <Button onClick={() => void install()}>Instalar</Button>,
    ios: <IosInstallSteps />,
    manual: (
      <div className="space-y-2">
        <p>
          Abra o menu do navegador e escolha &quot;Instalar&quot; ou
          &quot;Adicionar à tela inicial&quot;.
        </p>
        <p className="text-[13px] text-ink-soft">
          Se a opção não aparecer, o Looma pode já estar instalado ou o
          navegador não permite instalar. Nesse caso, tente pelo Chrome ou pelo
          Edge.
        </p>
      </div>
    ),
  };

  return (
    <SettingsRow
      label="Instalar o Looma"
      description="Abra direto pela tela inicial, sem passar pelo navegador."
    >
      {content[mode]}
    </SettingsRow>
  );
}
