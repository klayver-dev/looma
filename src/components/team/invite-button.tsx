"use client";

import { PlusIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Highlight } from "@/components/common/highlight";
import { PersonAvatar } from "@/components/common/person-avatar";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Modal, ModalActions, ModalBody } from "@/components/ui/modal";
import { useInvite } from "@/hooks/team/use-team-mutations";
import { useCandidates } from "@/hooks/team/use-team-queries";
import { useDebouncedText } from "@/hooks/use-debounced-text";
import { emailSchema } from "@/schemas/account-schema";
import { errorMessage } from "@/services/api/api-error";
import type { Candidate } from "@/types/api";
import { normalize, plural } from "@/utils/text";

const NOT_REGISTERED =
  "Essa pessoa ainda não tem cadastro. Peça para ela se cadastrar antes.";

/** Convida quem já se cadastrou (TEL-62). */
export function InviteButton() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <PlusIcon />
        Convidar
      </Button>
      <Modal open={open} onClose={close} title="Convidar para o time">
        <ModalBody>
          <InviteForm onClose={close} />
        </ModalBody>
      </Modal>
    </>
  );
}

/** Pessoa escrita no campo, ou o que falta para saber quem é. */
function findEmail(
  text: string,
  people: readonly Candidate[],
): { email: string } | { problem: string } {
  const typed = normalize(text);
  if (!typed) return { problem: "Escolha uma pessoa da lista." };
  const matches = people.filter(({ name, email }) =>
    [name, email].some((value) => normalize(value) === typed),
  );
  if (matches.length > 1)
    return {
      problem: "Tem mais de uma pessoa com esse nome. Escolha na lista.",
    };
  if (matches[0]) return { email: matches[0].email };
  // Um e-mail fora da lista vai para a API, que sabe se ele tem cadastro.
  const email = emailSchema.safeParse(text);
  return email.success ? { email: email.data } : { problem: NOT_REGISTERED };
}

function InviteForm({ onClose }: { onClose: () => void }) {
  const [search, setSearch] = useState("");
  const [text, setText] = useDebouncedText(search, setSearch);
  const [problem, setProblem] = useState<string | null>(null);
  const { data } = useCandidates(search.trim());
  const invite = useInvite();
  const people = data?.items ?? [];
  const total = data?.pagination.totalItems ?? 0;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = findEmail(text, people);
    if ("problem" in found) return setProblem(found.problem);
    setProblem(null);
    invite.mutate(found.email, {
      onSuccess: () => {
        onClose();
        toast("Convite enviado.");
      },
      onError: (error) => setProblem(errorMessage(error)),
    });
  };

  return (
    <form noValidate onSubmit={submit}>
      <Field label="Nome ou e-mail" error={problem ?? undefined}>
        {(control) => (
          <Input
            {...control}
            autoFocus
            autoComplete="off"
            placeholder="Digite para buscar"
            value={text}
            onChange={({ target }) => {
              setText(target.value);
              setProblem(null);
            }}
          />
        )}
      </Field>
      {data && (
        <div className="mt-2.5 rounded-[14px] border border-line p-1.5">
          <p role="status" className="px-2.5 py-[7px] text-xs text-ink-soft">
            {total
              ? `${plural(total, "cadastrado", "cadastrados")} sem time`
              : "Ninguém cadastrado com esse nome ou e-mail. A pessoa precisa se cadastrar antes."}
          </p>
          <div className="max-h-[230px] overflow-y-auto">
            {people.map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => {
                  setText(person.email);
                  setProblem(null);
                }}
                className="flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-2.5 py-2 text-left outline-none hover:bg-panel-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-light"
              >
                <PersonAvatar person={person} muted />
                <span className="min-w-0 flex-1 wrap-anywhere">
                  <span className="block leading-[1.35] font-medium">
                    <Highlight text={person.name} search={search} />
                  </span>
                  <span className="block text-xs text-ink-soft">
                    <Highlight text={person.email} search={search} />
                  </span>
                </span>
                {person.pendingInvitationId && (
                  <Chip color="blue">Convite enviado</Chip>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
      <ModalActions>
        <Button variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={invite.isPending}>
          {invite.isPending ? "Convidando..." : "Convidar"}
        </Button>
      </ModalActions>
    </form>
  );
}
