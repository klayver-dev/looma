"use client";

import { useState } from "react";
import { toast } from "sonner";

import { ExternalLink } from "@/components/common/markdown";
import { PullRequestForm } from "@/components/tasks/pull-request-form";
import { Button } from "@/components/ui/button";
import { Modal, ModalBody } from "@/components/ui/modal";
import { useUpdatePullRequests } from "@/hooks/tasks/use-task-mutations";
import type { Task } from "@/types/api";

/** Links das PRs, que podem ser corrigidos depois (PRL-07 e PRL-11). */
export function TaskPullRequests({ task }: { task: Task }) {
  const [open, setOpen] = useState(false);
  const update = useUpdatePullRequests(task.number);
  const canEdit = task.allowedActions.includes("edit_pull_requests");
  const urls = task.pullRequestUrls;
  const close = () => setOpen(false);
  if (!urls.length && !canEdit) return null;

  return (
    <section className="mb-5">
      <h3 className="mb-2 text-[13px] font-semibold">PRs</h3>
      <ul className="flex flex-col gap-1">
        {urls.map((url) => (
          <li key={url}>
            <ExternalLink href={url}>{url}</ExternalLink>
          </li>
        ))}
      </ul>
      {canEdit && (
        <>
          <Button
            variant="outline"
            size="sm"
            className={urls.length ? "mt-2" : undefined}
            onClick={() => setOpen(true)}
          >
            {urls.length ? "Alterar links" : "Adicionar link"}
          </Button>
          <Modal open={open} onClose={close} title="Links das PRs">
            <ModalBody>
              <PullRequestForm
                urls={urls}
                onSubmit={async (next) => {
                  await update.mutateAsync(next);
                  close();
                  toast("Links salvos.");
                }}
                onCancel={close}
                cancelLabel="Cancelar"
                action={(isSubmitting) => (
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Salvando..." : "Salvar"}
                  </Button>
                )}
              />
            </ModalBody>
          </Modal>
        </>
      )}
    </section>
  );
}
