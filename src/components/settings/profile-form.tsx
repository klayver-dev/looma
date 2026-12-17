"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { AvatarField } from "@/components/settings/avatar-field";
import {
  SettingsActions,
  SettingsField,
} from "@/components/settings/settings-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSession } from "@/contexts/session-context";
import { useUpdateProfile } from "@/hooks/session/use-profile-mutations";
import { showApiError } from "@/lib/form-errors";
import { profileSchema } from "@/schemas/account-schema";
import type { Me } from "@/types/api";
import { formatPhone } from "@/utils/phone";

const toValues = ({ name, whatsapp }: Me) => ({
  name,
  whatsapp: formatPhone(whatsapp ?? ""),
});

/** Nome, foto e WhatsApp da pessoa (CFG-02). */
export function ProfileForm() {
  const { me } = useSession();
  const update = useUpdateProfile();
  const {
    register,
    control: form,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<
    z.input<typeof profileSchema>,
    unknown,
    z.output<typeof profileSchema>
  >({ resolver: zodResolver(profileSchema), defaultValues: toValues(me) });

  const submit = handleSubmit((input) =>
    update.mutate(input, {
      onSuccess: (saved) => {
        reset(toValues(saved));
        toast("Perfil salvo.");
      },
      onError: (error) => showApiError(error, setError, ["name", "whatsapp"]),
    }),
  );

  return (
    <form noValidate onSubmit={submit}>
      <AvatarField />
      <SettingsField
        label="Nome"
        description="Como as outras pessoas do time veem você."
        error={errors.name?.message}
      >
        {(control) => (
          <Input
            {...control}
            {...register("name")}
            autoComplete="name"
            placeholder="Seu nome"
          />
        )}
      </SettingsField>
      <SettingsField label="E-mail" description="Usado para entrar no Looma.">
        {(control) => (
          <Input
            {...control}
            value={me.email}
            readOnly
            className="text-ink-soft"
          />
        )}
      </SettingsField>
      <SettingsField
        label="WhatsApp"
        description="Opcional. Serve para recuperar a senha."
        error={errors.whatsapp?.message}
      >
        {(control) => (
          <Controller
            control={form}
            name="whatsapp"
            render={({ field }) => (
              <Input
                {...control}
                {...field}
                value={field.value ?? ""}
                onChange={({ target }) =>
                  field.onChange(formatPhone(target.value))
                }
                type="tel"
                autoComplete="tel-national"
                placeholder="(11) 90000-0000"
              />
            )}
          />
        )}
      </SettingsField>
      <SettingsActions error={errors.root?.message}>
        <Button variant="outline" onClick={() => reset(toValues(me))}>
          Cancelar
        </Button>
        <Button type="submit" disabled={update.isPending}>
          {update.isPending ? "Salvando..." : "Salvar alterações"}
        </Button>
      </SettingsActions>
    </form>
  );
}
