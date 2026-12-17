import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/panel";
import { errorMessage } from "@/services/api/api-error";

interface LoadErrorProps {
  error: unknown;
  onRetry: () => void;
}

/** Mostra por que os dados não chegaram e deixa tentar de novo. */
export function LoadError({ error, onRetry }: LoadErrorProps) {
  return (
    <div role="alert">
      <EmptyState>
        <p>{errorMessage(error)}</p>
        <Button variant="outline" className="mt-3" onClick={onRetry}>
          Tentar de novo
        </Button>
      </EmptyState>
    </div>
  );
}
