"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { LoadError } from "@/components/common/load-error";
import { ClaudeLogo } from "@/components/settings/brand-logos";
import { ConnectClaudeModal } from "@/components/settings/connect-claude-modal";
import { Button } from "@/components/ui/button";
import { ConfirmModal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAccessKeys,
  useRemoveAccessKey,
} from "@/hooks/integrations/use-access-keys";
import type { AccessKey } from "@/types/api";
import { formatDate } from "@/utils/dates";

/** Liga o Claude ao Looma, para criar e ver tarefas pela conversa (INT-01). */
export function ClaudeSection() {
  const { data, error, refetch } = useAccessKeys();
  const [connecting, setConnecting] = useState(false);

  return (
    <section aria-labelledby="claude-title" className="border-b border-line">
      <header className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3.5 py-4">
        <span className="grid size-10 place-items-center rounded-[10px] bg-[#d97757] text-white">
          <ClaudeLogo className="size-6" />
        </span>
        <div className="min-w-0">
          <h2 id="claude-title" className="font-semibold">
            Claude
          </h2>
          <p className="text-[13px] text-ink-soft">
            Peça pelo chat para criar, ver, iniciar e finalizar tarefas.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setConnecting(true)}>
          <PlusIcon />
          Conectar
        </Button>
      </header>
      {data ? (
        data.length ? (
          <ul className="pb-2">
            {data.map((accessKey) => (
              <AccessKeyItem key={accessKey.id} accessKey={accessKey} />
            ))}
          </ul>
        ) : (
          <EmptyState>Nenhum Claude conectado.</EmptyState>
        )
      ) : error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <Skeleton className="mb-4 h-[56px]" />
      )}
      {connecting && (
        <ConnectClaudeModal onClose={() => setConnecting(false)} />
      )}
    </section>
  );
}

function AccessKeyItem({ accessKey }: { accessKey: AccessKey }) {
  const { id, name, createdAt, lastUsedAt } = accessKey;
  const [confirming, setConfirming] = useState(false);
  const remove = useRemoveAccessKey();

  return (
    <li className="flex flex-wrap items-center gap-3 border-t border-line py-[11px]">
      <span className="min-w-[160px] flex-1 wrap-anywhere">
        <strong className="block font-semibold">{name}</strong>
        <small className="block text-[13px] text-ink-soft">
          Conectado em {formatDate(createdAt)}.{" "}
          {lastUsedAt
            ? `Usado pela última vez em ${formatDate(lastUsedAt)}.`
            : "Ainda não foi usado."}
        </small>
      </span>
      <Button
        variant="outline"
        size="sm"
        aria-label={`Desconectar ${name}`}
        onClick={() => setConfirming(true)}
      >
        Desconectar
      </Button>
      <ConfirmModal
        open={confirming}
        onClose={() => setConfirming(false)}
        title={`Desconectar ${name}?`}
        confirmLabel="Desconectar"
        destructive
        onConfirm={async () => {
          await remove.mutateAsync(id);
          toast(`${name}: desconectado.`);
        }}
      >
        Ele perde o acesso ao Looma na hora. As tarefas que ele criou continuam.
      </ConfirmModal>
    </li>
  );
}
