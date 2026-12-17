import type { ReactNode } from "react";

import { NotificationBell } from "@/components/layout/notification-bell";

interface PageHeaderProps {
  title: ReactNode;
  /** Botões da tela, antes do sino. */
  children?: ReactNode;
}

/** Topo das telas: o título, as ações e o sino. Acompanha a rolagem. */
export function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 border-b border-line bg-page px-4 py-[11px] md:px-6">
      <h1 className="min-w-0 text-[22px] leading-[1.2] font-semibold">
        {title}
      </h1>
      <div className="flex items-center gap-2">
        {children}
        <NotificationBell />
      </div>
    </header>
  );
}

/** Conteúdo da tela, com a margem padrão. */
export function PageBody({ children }: { children: ReactNode }) {
  return (
    <div className="min-w-0 flex-1 px-4 pt-[18px] pb-[60px] text-sm md:px-6">
      {children}
    </div>
  );
}
