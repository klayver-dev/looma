import type { ReactNode } from "react";

import { NotificationBell } from "@/components/layout/notification-bell";

interface SettingsPageProps {
  title: string;
  description: string;
  children: ReactNode;
}

/** Painel de uma seção de Configurações: título, explicação e conteúdo. */
export function SettingsPage({
  title,
  description,
  children,
}: SettingsPageProps) {
  return (
    <div className="px-7 pb-12 text-sm max-sm:px-4 max-sm:pb-10">
      <header className="flex items-center justify-between gap-3 pt-5 max-sm:pt-4">
        <h1 className="text-[22px] leading-[1.2] font-semibold">{title}</h1>
        <NotificationBell />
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
