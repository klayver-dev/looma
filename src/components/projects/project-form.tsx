"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FolderIcon, UserIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { ClientModal } from "@/components/projects/client-modal";
import { LogoField, type PickedLogo } from "@/components/projects/logo-field";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormError } from "@/components/ui/form-error";
import { Input } from "@/components/ui/input";
import { ModalActions, ModalBody } from "@/components/ui/modal";
import { OptionCards } from "@/components/ui/option-cards";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useClients } from "@/hooks/clients/use-clients-queries";
import {
  useCreateProject,
  useSaveLogo,
  useUpdateProject,
} from "@/hooks/projects/use-project-mutations";
import { showApiError } from "@/lib/form-errors";
import { projectFormSchema } from "@/schemas/project-schema";
import { errorMessage } from "@/services/api/api-error";
import type { Project } from "@/types/api";

const NEW_CLIENT = "new";
const FIELDS = ["name", "clientId", "description"] as const;
const OWNERS = [
  { value: "client", label: "De um cliente", icon: FolderIcon },
  { value: "personal", label: "Pessoal", icon: UserIcon },
] as const;

interface ProjectFormProps {
  /** Com um projeto, o formulário edita. */
  project?: Project;
  onClose: () => void;
  onSaved: (project: Project) => void;
  /** Botões antes de Cancelar, como o de arquivar. */
  children?: ReactNode;
}

/** Formulário de criar e de editar projeto. */
export function ProjectForm({
  project,
  onClose,
  onSaved,
  children,
}: ProjectFormProps) {
  const clients = useClients();
  const create = useCreateProject();
  const update = useUpdateProject(project?.id ?? "");
  const saveLogo = useSaveLogo();
  const [addingClient, setAddingClient] = useState(false);
  const [logo, setLogo] = useState<PickedLogo>({
    file: null,
    url: project?.logoUrl ?? null,
  });
  const {
    register,
    control: form,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<
    z.input<typeof projectFormSchema>,
    unknown,
    z.output<typeof projectFormSchema>
  >({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: project?.name ?? "",
      personal: project?.personal ?? false,
      clientId: project?.client?.id ?? null,
      description: project?.description ?? "",
    },
  });
  const personal = useWatch({ control: form, name: "personal" });

  // Cliente arquivado só aparece se já for o do projeto.
  const options = (clients.data?.items ?? [])
    .filter(
      ({ id, status }) => status === "active" || id === project?.client?.id,
    )
    .map(({ id, name }) => ({ value: id, label: name }));

  const submit = handleSubmit(async (input) => {
    let saved: Project;
    try {
      saved = project
        ? await update.mutateAsync({
            name: input.name,
            description: input.description,
            ...(!personal && input.clientId && { clientId: input.clientId }),
          })
        : await create.mutateAsync({
            ...input,
            clientId: personal ? null : input.clientId,
          });
    } catch (error) {
      showApiError(error, setError, FIELDS);
      return;
    }

    let logoProblem: string | null = null;
    if (logo.file || logo.url !== (project?.logoUrl ?? null)) {
      try {
        await saveLogo.mutateAsync({ projectId: saved.id, file: logo.file });
      } catch (error) {
        logoProblem = errorMessage(error);
      }
    }
    onClose();
    onSaved(saved);
    toast(project ? "Projeto salvo." : "Projeto criado.");
    // O projeto já existe, então a falha da logo não volta para o formulário.
    if (logoProblem) toast.error(`A logo não foi salva. ${logoProblem}`);
  });

  return (
    <ModalBody>
      <form
        noValidate
        onSubmit={submit}
        className="grid gap-6 sm:grid-cols-[148px_minmax(0,1fr)]"
      >
        <LogoField value={logo} onChange={setLogo} />
        <div className="flex min-w-0 flex-col gap-3.5">
          {!project && (
            <OptionCards
              label="Esse projeto é"
              value={personal ? "personal" : "client"}
              options={OWNERS}
              onChange={(owner) => setValue("personal", owner === "personal")}
            />
          )}
          <Field label="Nome do projeto" error={errors.name?.message}>
            {(control) => (
              <Input
                {...control}
                {...register("name")}
                maxLength={80}
                autoComplete="off"
                placeholder="Ex.: Loja virtual"
              />
            )}
          </Field>
          {!personal && (
            <Controller
              control={form}
              name="clientId"
              render={({ field }) => (
                <Field label="Cliente" error={errors.clientId?.message}>
                  {(control) => (
                    <Select
                      {...control}
                      value={field.value ?? ""}
                      options={[
                        ...options,
                        { value: NEW_CLIENT, label: "+ Cadastrar cliente" },
                      ]}
                      onChange={(next) =>
                        next === NEW_CLIENT
                          ? setAddingClient(true)
                          : field.onChange(next)
                      }
                    />
                  )}
                </Field>
              )}
            />
          )}
          <Field
            label="Descrição (opcional)"
            error={errors.description?.message}
          >
            {(control) => (
              <Textarea
                {...control}
                {...register("description")}
                className="min-h-20"
                placeholder="O que é esse projeto?"
              />
            )}
          </Field>
          {personal && (
            <p className="text-ink-soft">
              Só você vê o projeto pessoal, e ele não conta pontos.
            </p>
          )}
          {!project && (
            <p className="text-ink-soft">O projeto começa na v1.</p>
          )}
          <FormError>{errors.root?.message}</FormError>
          <ModalActions>
            {children}
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Salvando..."
                : project
                  ? "Salvar"
                  : "Criar projeto"}
            </Button>
          </ModalActions>
        </div>
      </form>
      {/* Fora do formulário, para o envio de um não disparar o outro. */}
      {addingClient && (
        <ClientModal
          onClose={() => setAddingClient(false)}
          onCreated={({ id }) =>
            setValue("clientId", id, { shouldValidate: true })
          }
        />
      )}
    </ModalBody>
  );
}
