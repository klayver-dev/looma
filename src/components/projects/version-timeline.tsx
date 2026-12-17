"use client";

import { CheckIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { LoadError } from "@/components/common/load-error";
import { CreateVersionButton } from "@/components/projects/create-version-button";
import { VersionChip } from "@/components/projects/version-chip";
import { Button } from "@/components/ui/button";
import { ConfirmModal } from "@/components/ui/modal";
import { Panel } from "@/components/ui/panel";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useReleaseVersion } from "@/hooks/projects/use-project-mutations";
import { useProjectView } from "@/hooks/projects/use-project-view";
import { useVersions } from "@/hooks/projects/use-projects-queries";
import { cn } from "@/lib/utils";
import type { Project, Version } from "@/types/api";
import { formatDate } from "@/utils/dates";
import { versionName } from "@/utils/version-labels";

/** Versões do projeto, da mais nova para a primeira (TEL-45). */
export function VersionTimeline({ project }: { project: Project }) {
  const { data, error, refetch } = useVersions(project.id);

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-ink-soft">Todo projeto começa na v1.</p>
        {project.status === "active" && (
          <CreateVersionButton project={project} />
        )}
      </div>
      {error && !data ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <Skeleton className="h-40 max-w-[820px]" />
      ) : (
        <ol className="max-w-[820px]">
          {data.map((version) => (
            <VersionItem
              key={version.number}
              projectId={project.id}
              version={version}
            />
          ))}
        </ol>
      )}
    </section>
  );
}

interface VersionItemProps {
  projectId: string;
  version: Version;
}

function VersionItem({ projectId, version }: VersionItemProps) {
  const { number, releasedAt, deliveredTasks, totalTasks, pendingTasks } =
    version;
  const { showTasksOf } = useProjectView();
  const [releasing, setReleasing] = useState(false);
  const release = useReleaseVersion(projectId);

  return (
    <li className="relative grid grid-cols-[44px_minmax(0,1fr)] gap-4 pb-[18px] not-last:before:absolute not-last:before:top-11 not-last:before:bottom-0 not-last:before:left-[21px] not-last:before:w-0.5 not-last:before:bg-line max-sm:gap-3">
      <span
        aria-hidden
        className={cn(
          "grid size-11 place-items-center rounded-full border text-[13px] font-semibold",
          releasedAt
            ? "border-tag-green-border bg-tag-green-bg text-tag-green-text"
            : "border-brand bg-panel",
        )}
      >
        {releasedAt ? <CheckIcon className="size-[18px]" /> : `v${number}`}
      </span>
      <Panel className="px-[17px] py-[15px]">
        <header className="flex flex-wrap items-center justify-between gap-2.5">
          <h2 className="text-[15px] font-semibold">{versionName(version)}</h2>
          <VersionChip released={Boolean(releasedAt)} />
        </header>
        {releasedAt && (
          <p className="mt-1.5 text-ink-soft">
            Lançada em {formatDate(releasedAt)}.
          </p>
        )}
        <div className="mt-3.5 flex items-center gap-2.5">
          <Progress
            value={version.deliveredPercent}
            label={`Entrega da v${number}`}
          />
          <span className="tabular-nums">{version.deliveredPercent}%</span>
        </div>
        <footer className="mt-3 flex flex-wrap items-center justify-between gap-2.5 text-[13px]">
          <span className="text-ink-soft tabular-nums">
            {deliveredTasks} de {totalTasks} tarefas entregues
          </span>
          <span className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => showTasksOf(number)}
            >
              Ver tarefas
            </Button>
            {!releasedAt && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setReleasing(true)}
              >
                Marcar como lançada
              </Button>
            )}
          </span>
        </footer>
      </Panel>
      <ConfirmModal
        open={releasing}
        onClose={() => setReleasing(false)}
        title={`Marcar v${number} como lançada?`}
        confirmLabel="Marcar como lançada"
        onConfirm={async () => {
          await release.mutateAsync(number);
          toast(`v${number} lançada.`);
        }}
      >
        {pendingText(pendingTasks, totalTasks)}
      </ConfirmModal>
    </li>
  );
}

/** A versão pode ser lançada com tarefas pendentes, mas o admin é avisado. */
function pendingText(pending: number, total: number) {
  if (!total) return "Esta versão ainda não tem tarefas.";
  if (!pending) return "Todas as tarefas desta versão foram entregues.";
  return pending === 1
    ? "Ainda há 1 tarefa pendente nesta versão. Ela continua aberta."
    : `Ainda há ${pending} tarefas pendentes nesta versão. Elas continuam abertas.`;
}
