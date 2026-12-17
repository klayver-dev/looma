"use client";

import { useState } from "react";
import { toast } from "sonner";

import { ProjectForm } from "@/components/projects/project-form";
import { Button } from "@/components/ui/button";
import { ConfirmModal, Modal } from "@/components/ui/modal";
import { useUpdateProject } from "@/hooks/projects/use-project-mutations";
import { errorMessage } from "@/services/api/api-error";
import type { Project } from "@/types/api";

/** Edita o projeto e, dentro do modal, arquiva ou reativa (PRJ-09). */
export function EditProjectButton({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const update = useUpdateProject(project.id);
  const close = () => setOpen(false);
  const archived = project.status === "archived";

  const reactivate = () =>
    update.mutate(
      { status: "active" },
      {
        onSuccess: () => {
          close();
          toast("Projeto reativado.");
        },
        onError: (error) => toast.error(errorMessage(error)),
      },
    );

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Editar projeto
      </Button>
      <Modal open={open} onClose={close} size="md" title="Editar projeto">
        <ProjectForm project={project} onClose={close} onSaved={() => {}}>
          {archived ? (
            <Button
              variant="outline"
              disabled={update.isPending}
              onClick={reactivate}
            >
              Reativar
            </Button>
          ) : (
            <Button
              variant="destructive-outline"
              onClick={() => setArchiving(true)}
            >
              Arquivar
            </Button>
          )}
        </ProjectForm>
      </Modal>
      <ConfirmModal
        open={archiving}
        onClose={() => setArchiving(false)}
        title={`Arquivar ${project.name}?`}
        confirmLabel="Arquivar projeto"
        onConfirm={async () => {
          await update.mutateAsync({ status: "archived" });
          close();
          toast("Projeto arquivado.");
        }}
      >
        O projeto deixa de aparecer ao criar tarefa. As tarefas e os pontos
        continuam no histórico.
      </ConfirmModal>
    </>
  );
}
