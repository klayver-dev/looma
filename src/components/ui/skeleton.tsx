import { cn } from "@/lib/utils";

/** Espaço de um conteúdo que ainda está carregando. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-[9px] bg-panel-2 motion-reduce:animate-none",
        className,
      )}
    />
  );
}
