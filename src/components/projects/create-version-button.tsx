"use client";

import { PlusIcon } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-error";
import { Modal, ModalActions, ModalBody } from "@/components/ui/modal";
import { useCreateVersion } from "@/hooks/projects/use-project-mutations";
import { errorMessage } from "@/services/api/api-error";
import type { Project, VersionChanges } from "@/types/api";
import { VERSION_CHANGES_LABELS } from "@/utils/version-labels";

const OPTIONS = Object.entries(VERSION_CHANGES_LABELS) as [
  VersionChanges,
  string,
][];

/** Cria a próxima versão do projeto (PRJ-13 e PRJ-14). */
export function CreateVersionButton({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const next = project.currentVersion + 1;
  const close = () => setOpen(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <PlusIcon />
        Criar v{next}
      </Button>
      <Modal
        open={open}
        onClose={close}
        title={`Criar v${next} de ${project.name}`}
      >
        <ModalBody>
          <VersionForm projectId={project.id} next={next} onClose={close} />
        </ModalBody>
      </Modal>
    </>
  );
}

interface VersionFormProps {
  projectId: string;
  next: number;
  onClose: () => void;
}

function VersionForm({ projectId, next, onClose }: VersionFormProps) {
  const name = useId();
  const [changes, setChanges] = useState<VersionChanges>("visual");
  const create = useCreateVersion(projectId);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    create.mutate(
      { changes },
      {
        onSuccess: ({ number }) => {
          onClose();
          toast(`v${number} criada.`);
        },
      },
    );
  };

  return (
    <form onSubmit={submit}>
      <fieldset className="min-w-0">
        <legend className="mb-1.5 text-[13px] font-medium">
          O que muda nesta versão
        </legend>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {OPTIONS.map(([value, label]) => (
            <label
              key={value}
              className="flex min-h-[46px] cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-line px-3 text-[13px] has-checked:border-brand has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-light"
            >
              {label}
              <input
                type="radio"
                name={name}
                value={value}
                checked={value === changes}
                onChange={() => setChanges(value)}
                className="size-4 shrink-0 accent-brand outline-none"
              />
            </label>
          ))}
        </div>
      </fieldset>
      <p className="my-3.5 text-ink-soft">
        As tarefas novas do projeto passam a entrar na v{next}.
      </p>
      <FormError>{create.error && errorMessage(create.error)}</FormError>
      <ModalActions>
        <Button variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? "Criando..." : `Criar v${next}`}
        </Button>
      </ModalActions>
    </form>
  );
}
