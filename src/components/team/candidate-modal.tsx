"use client";

import { useState } from "react";
import { toast } from "sonner";

import { PersonAvatar } from "@/components/common/person-avatar";
import { Button } from "@/components/ui/button";
import {
  ConfirmModal,
  Modal,
  ModalActions,
  ModalBody,
} from "@/components/ui/modal";
import {
  useCancelInvitation,
  useInvite,
  useRemoveCandidate,
} from "@/hooks/team/use-team-mutations";
import { errorMessage } from "@/services/api/api-error";
import type { Candidate } from "@/types/api";
import { formatDate } from "@/utils/dates";

const LOGIN_LABELS = {
  password: "E-mail e senha",
  google: "Conta Google",
} as const;

interface CandidateModalProps {
  candidate: Candidate;
  onClose: () => void;
}

/** Dados de quem está sem time, com convidar e apagar (ACE-17). */
export function CandidateModal({ candidate, onClose }: CandidateModalProps) {
  const { name, email, pendingInvitationId } = candidate;
  const [asking, setAsking] = useState<"cancel" | "delete" | null>(null);
  const invite = useInvite();
  const cancelInvitation = useCancelInvitation();
  const remove = useRemoveCandidate();
  const back = () => setAsking(null);

  return (
    <>
      <Modal open onClose={onClose} title="Perfil">
        <ModalBody>
          <div className="mb-4 flex items-center gap-3.5">
            <PersonAvatar person={candidate} size="xl" muted />
            <div className="min-w-0 wrap-anywhere">
              <strong className="block font-semibold">{name}</strong>
              <span className="text-ink-soft">{email}</span>
            </div>
          </div>
          <dl className="grid grid-cols-[92px_1fr] gap-y-2 [&>dt]:text-ink-soft">
            <dt>Cadastro</dt>
            <dd className="tabular-nums">
              {formatDate(candidate.registeredAt)}
            </dd>
            <dt>Entra com</dt>
            <dd>
              {candidate.loginMethods
                .map((method) => LOGIN_LABELS[method])
                .join(" ou ")}
            </dd>
            <dt>Time</dt>
            <dd>{pendingInvitationId ? "Convite enviado" : "Sem time"}</dd>
          </dl>
          {!candidate.canDelete && (
            <p className="mt-3 text-ink-soft">
              Já esteve no time, então a conta fica guardada com o histórico.
            </p>
          )}
          <ModalActions>
            {candidate.canDelete && (
              <Button
                variant="destructive-outline"
                onClick={() => setAsking("delete")}
              >
                Apagar
              </Button>
            )}
            {pendingInvitationId ? (
              <Button variant="outline" onClick={() => setAsking("cancel")}>
                Cancelar convite
              </Button>
            ) : (
              <Button
                disabled={invite.isPending}
                onClick={() =>
                  invite.mutate(email, {
                    onSuccess: () => {
                      onClose();
                      toast("Convite enviado.");
                    },
                    onError: (error) => toast.error(errorMessage(error)),
                  })
                }
              >
                Convidar
              </Button>
            )}
          </ModalActions>
        </ModalBody>
      </Modal>
      <ConfirmModal
        open={asking === "delete"}
        onClose={back}
        title={`Apagar ${name}?`}
        confirmLabel="Apagar conta"
        cancelLabel="Voltar"
        destructive
        onConfirm={async () => {
          await remove.mutateAsync(candidate.id);
          onClose();
          toast(`Conta de ${name} apagada.`);
        }}
      >
        A conta {email} será apagada do sistema. Não dá para desfazer.
      </ConfirmModal>
      <ConfirmModal
        open={asking === "cancel"}
        onClose={back}
        title="Cancelar o convite?"
        confirmLabel="Cancelar convite"
        cancelLabel="Voltar"
        destructive
        onConfirm={async () => {
          if (!pendingInvitationId) return;
          await cancelInvitation.mutateAsync(pendingInvitationId);
          onClose();
          toast("Convite cancelado.");
        }}
      >
        {name} ainda não respondeu. Com o convite cancelado, a conta continua
        sem time.
      </ConfirmModal>
    </>
  );
}
