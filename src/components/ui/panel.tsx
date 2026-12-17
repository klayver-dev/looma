import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Caixa padrão das telas: fundo de painel, borda fina e cantos redondos. */
export function Panel({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-xl border border-line bg-panel",
        className,
      )}
      {...props}
    />
  );
}

interface TitledPanelProps {
  title: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Bloco com título, como os do Dashboard. */
export function TitledPanel({
  title,
  action,
  className,
  children,
}: TitledPanelProps) {
  return (
    <Panel className={cn("px-[18px] py-4", className)}>
      <header className="mb-2.5 flex items-center justify-between gap-2.5">
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
          {title}
        </h2>
        {action}
      </header>
      {children}
    </Panel>
  );
}

/** Texto de quando não há nada para mostrar. */
export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line px-5 py-9 text-center text-ink-soft">
      {children}
    </div>
  );
}
