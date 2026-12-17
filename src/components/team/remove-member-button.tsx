"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { LoadError } from "@/components/common/load-error";
import { PersonAvatar } from "@/components/common/person-avatar";
import { Button } from "@/components/ui/button";
import { Modal, ModalActions, ModalBody } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { useRemoveMember } from "@/hooks/team/use-team-mutations";
import { useMemberRemoval, useMembers } from "@/hooks/team/use-team-queries";
import { ROUTES } from "@/lib/routes";
import { errorMessage } from "@/services/api/api-error";
import type { PersonRef } from "@/types/api";
import { plural } from "@/utils/text";

/** Tira a pessoa do time. Os pontos dela ficam no histórico (ACE-12). */
export function RemoveMemberButton({ person }: { person: PersonRef }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="destructive-outline" onClick={() => setOpen(true)}>
        Tirar do time
      </Button>
      {open && (
        <RemoveMemberModal person={person} onClose={() => setOpen(false)} />
      )}
    </>
  );
}

interface RemoveMemberModalProps {
  person: PersonRef;
  onClose: () => void;
}

function RemoveMemberModal({ person, onClose }: RemoveMemberModalProps) {
  const router = useRouter();
  const [choosing, setChoosing] = useState(false);
  const [receiverId, setReceiverId] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const { data, error, refetch } = useMemberRemoval(person.id);
  const remove = useRemoveMember(person.id);
  const pending = data?.pendingTasks ?? 0;

  const confirm = () => {
    if (pending && !receiverId)
      return setProblem("Escolha quem recebe as tarefas.");
    setProblem(null);
    remove.mutate(pending ? receiverId : null, {
      onSuccess: () => {
        onClose();
        router.push(ROUTES.team);
        toast(`${person.name} saiu do time.`);
      },
      onError: (cause) => {
        setProblem(errorMessage(cause));
        // Uma tarefa nova pode ter chegado depois que o modal abriu.
        void refetch();
      },
    });
  };

  const removeButton = (
    <Button
      variant="destructive"
      disabled={remove.isPending || !data}
      onClick={confirm}
    >
      {remove.isPending ? "Tirando..." : "Tirar do time"}
    </Button>
  );
  const alert = problem && (
    <p role="alert" className="mt-3 text-red">
      {problem}
    </p>
  );

  if (choosing)
    return (
      <Modal open onClose={onClose} title="Para quem vão as tarefas?">
        <ModalBody>
          <p className="mb-4">
            {pending === 1
              ? `A tarefa pendente de ${person.name} passa para o dev escolhido.`
              : `As ${pending} tarefas pendentes de ${person.name} passam para o dev escolhido.`}
          </p>
          <ReceiverOptions
            leavingId={person.id}
            value={receiverId}
            onChange={(id) => {
              setReceiverId(id);
              setProblem(null);
            }}
          />
          {alert}
          <ModalActions>
            <Button
              variant="outline"
              disabled={remove.isPending}
              onClick={() => {
                setChoosing(false);
                setProblem(null);
              }}
            >
              Voltar
            </Button>
            {removeButton}
          </ModalActions>
        </ModalBody>
      </Modal>
    );

  return (
    <Modal open onClose={onClose} title={`Tirar ${person.name} do time?`}>
      <ModalBody>
        <p>
          {person.name} deixa de ver o Looma, mas as tarefas e os pontos
          continuam no histórico.
        </p>
        {error && !data ? (
          <div className="mt-3">
            <LoadError error={error} onRetry={() => void refetch()} />
          </div>
        ) : !data ? (
          <Skeleton className="mt-3 h-10" />
        ) : (
          <p className="mt-3">
            {pending
              ? `${person.name} tem ${plural(pending, "tarefa pendente", "tarefas pendentes")}. Na próxima etapa, você escolhe para qual dev ${pending === 1 ? "ela vai" : "elas vão"}.`
              : `${person.name} não tem tarefas pendentes.`}
          </p>
        )}
        {alert}
        <ModalActions>
          <Button
            variant="outline"
            disabled={remove.isPending}
            onClick={onClose}
          >
            Cancelar
          </Button>
          {pending ? (
            <Button onClick={() => setChoosing(true)}>Continuar</Button>
          ) : (
            removeButton
          )}
        </ModalActions>
      </ModalBody>
    </Modal>
  );
}

interface ReceiverOptionsProps {
  leavingId: string;
  value: string | null;
  onChange: (personId: string) => void;
}

function ReceiverOptions({ leavingId, value, onChange }: ReceiverOptionsProps) {
  const { data: members = [] } = useMembers(true);
  const others = members.filter(({ id }) => id !== leavingId);
  const devs = others.filter(({ level }) => level === "dev");
  // Sem outro dev no time, as tarefas vão para um admin.
  const people = devs.length ? devs : others;

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-[13px] font-medium">Escolha o dev</legend>
      <div className="grid max-h-[300px] gap-2 overflow-y-auto">
        {people.map((person) => (
          <label
            key={person.id}
            className="flex min-h-[46px] cursor-pointer items-center gap-[11px] rounded-[10px] border border-line px-3 py-1.5 has-checked:border-brand has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-brand-light"
          >
            <PersonAvatar person={person} />
            <span className="min-w-0 flex-1 wrap-anywhere">{person.name}</span>
            <input
              type="radio"
              name="receiver"
              value={person.id}
              checked={person.id === value}
              onChange={() => onChange(person.id)}
              className="size-4 accent-brand outline-none"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
