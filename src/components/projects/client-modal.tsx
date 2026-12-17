"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormError } from "@/components/ui/form-error";
import { Input } from "@/components/ui/input";
import { Modal, ModalActions, ModalBody } from "@/components/ui/modal";
import { useCreateClient } from "@/hooks/clients/use-client-mutations";
import { showApiError } from "@/lib/form-errors";
import { clientSchema } from "@/schemas/project-schema";
import type { Client } from "@/types/api";

interface ClientModalProps {
  onClose: () => void;
  onCreated: (client: Client) => void;
}

/** Cadastra um cliente sem sair do formulário de projeto (PRJ-20). */
export function ClientModal({ onClose, onCreated }: ClientModalProps) {
  const create = useCreateClient();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<z.infer<typeof clientSchema>>({
    resolver: zodResolver(clientSchema),
    defaultValues: { name: "" },
  });

  const submit = handleSubmit((input) =>
    create
      .mutateAsync(input)
      .then((client) => {
        onCreated(client);
        onClose();
        toast("Cliente cadastrado.");
      })
      .catch((error: unknown) => showApiError(error, setError, ["name"])),
  );

  return (
    <Modal open onClose={onClose} title="Cadastrar cliente">
      <ModalBody>
        <form noValidate onSubmit={submit}>
          <Field label="Nome do cliente" error={errors.name?.message}>
            {(control) => (
              <Input
                {...control}
                {...register("name")}
                autoFocus
                maxLength={80}
                autoComplete="off"
                placeholder="Ex.: Padaria Central"
              />
            )}
          </Field>
          <FormError>{errors.root?.message}</FormError>
          <ModalActions>
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Cadastrando..." : "Cadastrar"}
            </Button>
          </ModalActions>
        </form>
      </ModalBody>
    </Modal>
  );
}
