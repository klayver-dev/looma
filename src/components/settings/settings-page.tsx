import type { ReactNode } from "react";

import { NotificationBell } from "@/components/layout/notification-bell";
import { SettingsTitle } from "@/components/settings/settings-menu";

interface SettingsPageProps {
  title: string;
  description: string;
  /** Botões ao lado do título, como nas outras telas. */
  actions?: ReactNode;
  children: ReactNode;
}

/** Painel de uma seção de Configurações: título, explicação e conteúdo. */
export function SettingsPage({
  title,
  description,
  actions,
  children,
}: SettingsPageProps) {
  return (
    <div className="px-7 pb-12 text-sm max-sm:px-4 max-sm:pb-10">
      <header className="flex items-center justify-between gap-3 pt-5 max-sm:pt-4">
        <SettingsTitle>{title}</SettingsTitle>
        <div className="flex shrink-0 items-center gap-2">
          {actions}
          <NotificationBell />
        </div>
      </header>
      <div className="@container max-w-[944px]">
        <p className="border-b border-line pb-[18px] text-ink-soft">
          {description}
        </p>
        {children}
      </div>
    </div>
  );
}
