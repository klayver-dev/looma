"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CopyIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormError } from "@/components/ui/form-error";
import { Input } from "@/components/ui/input";
import { Modal, ModalActions, ModalBody } from "@/components/ui/modal";
import { useCreateAccessKey } from "@/hooks/integrations/use-access-keys";
import { API_URL } from "@/lib/env";
import { showApiError } from "@/lib/form-errors";
import { accessKeySchema } from "@/schemas/access-key-schema";
import { claudeCommand } from "@/utils/claude-command";

/** Cria a chave e mostra o comando que liga o Claude, uma vez só (INT-02). */
export function ConnectClaudeModal({ onClose }: { onClose: () => void }) {
  const create = useCreateAccessKey();

  return (
    <Modal open onClose={onClose} title="Conectar o Claude" size="md">
      <ModalBody>
        {create.data ? (
          <ConnectCommand token={create.data.token} onClose={onClose} />
        ) : (
          <KeyForm create={create} onClose={onClose} />
        )}
      </ModalBody>
    </Modal>
  );
}

interface KeyFormProps {
  create: ReturnType<typeof useCreateAccessKey>;
  onClose: () => void;
}

function KeyForm({ create, onClose }: KeyFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<z.infer<typeof accessKeySchema>>({
    resolver: zodResolver(accessKeySchema),
    defaultValues: { name: "Claude" },
  });

  const submit = handleSubmit((input) =>
    create.mutate(input, {
      onError: (error) => showApiError(error, setError, ["name"]),
    }),
  );

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <p className="text-ink-soft">
        O Claude vai agir em seu nome, com as suas permissões. Dá para
        desconectar quando quiser.
      </p>
      <Field label="Nome" error={errors.name?.message}>
        {(control) => (
          <Input
            {...control}
            {...register("name")}
            maxLength={40}
            autoComplete="off"
            placeholder="Ex.: Claude do notebook"
          />
        )}
      </Field>
      <FormError>{errors.root?.message}</FormError>
      <ModalActions>
        <Button variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? "Criando..." : "Continuar"}
        </Button>
      </ModalActions>
    </form>
  );
}

function ConnectCommand({
  token,
  onClose,
}: {
  token: string;
  onClose: () => void;
}) {
  const command = claudeCommand(token, API_URL, window.location.origin);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      toast("Comando copiado.");
    } catch {
      toast.error("Não deu para copiar. Selecione o texto e copie.");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <ol className="list-decimal space-y-1.5 pl-5">
        <li>Copie o comando e rode no terminal do seu computador.</li>
        <li>Abra uma conversa nova no Claude Code.</li>
        <li>
          Peça, por exemplo: &quot;Cria no Looma uma tarefa para corrigir o
          login&quot;.
        </li>
      </ol>
      <pre
        tabIndex={0}
        aria-label="Comando para conectar"
        className="rounded-[10px] border border-line bg-panel-2 p-3 font-mono text-[13px] break-all whitespace-pre-wrap select-all"
      >
        {command}
      </pre>
      <p className="text-[13px] text-ink-soft">
        O comando tem a sua chave de acesso e só aparece agora. Não mande para
        ninguém.
      </p>
      <ModalActions>
        <Button variant="outline" onClick={onClose}>
          Fechar
        </Button>
        <Button onClick={() => void copy()}>
          <CopyIcon />
          Copiar comando
        </Button>
      </ModalActions>
    </div>
  );
}
