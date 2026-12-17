import type { ReactNode } from "react";

interface AppNoticeProps {
  title: string;
  children: ReactNode;
  actions: ReactNode;
}

/** Aviso discreto no rodapé, que não bloqueia o restante da tela. */
export function AppNotice({ title, children, actions }: AppNoticeProps) {
  return (
    <section
      role="status"
      aria-label={title}
      className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 mx-auto max-md:bottom-[calc(84px+env(safe-area-inset-bottom))] flex max-w-sm flex-col gap-3 rounded-xl bg-popover p-4 text-sm text-popover-foreground shadow-lg ring-1 ring-foreground/10"
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-medium">{title}</h2>
        <div className="text-muted-foreground">{children}</div>
      </div>
      <div className="flex justify-end gap-2">{actions}</div>
    </section>
  );
}
