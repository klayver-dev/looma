import { Skeleton } from "@/components/ui/skeleton";

/** Estrutura das telas enquanto o Looma confere quem está logado. */
export function AppShellSkeleton() {
  return (
    <div className="flex min-h-dvh" role="status" aria-label="Carregando">
      <div className="flex h-dvh w-[236px] shrink-0 flex-col gap-2 border-r border-line bg-panel px-3 py-3.5 max-md:hidden">
        <Skeleton className="mb-4 h-[38px] w-28" />
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-[38px]" />
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex h-[61px] items-center border-b border-line px-4 md:px-6">
          <Skeleton className="h-6 w-36" />
        </div>
        <div className="grid gap-4 px-4 py-[18px] md:px-6">
          <Skeleton className="h-28" />
          <Skeleton className="h-64" />
        </div>
      </div>
    </div>
  );
}
