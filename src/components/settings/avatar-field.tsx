"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";

import { PersonAvatar } from "@/components/common/person-avatar";
import { SettingsRow } from "@/components/settings/settings-row";
import { Button } from "@/components/ui/button";
import { useSession } from "@/contexts/session-context";
import {
  useRemoveAvatar,
  useSaveAvatar,
} from "@/hooks/session/use-profile-mutations";
import { errorMessage } from "@/services/api/api-error";
import { IMAGE_ACCEPT, imageProblem } from "@/utils/image-file";

/** Foto do perfil, que é guardada assim que a pessoa escolhe (CFG-14). */
export function AvatarField() {
  const { me } = useSession();
  const picker = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const save = useSaveAvatar();
  const remove = useRemoveAvatar();
  const pending = save.isPending || remove.isPending;
  const onError = (error: unknown) => setProblem(errorMessage(error));

  const pick = (file: File | undefined) => {
    if (!file) return;
    const reason = imageProblem(file);
    setProblem(reason);
    if (!reason)
      save.mutate(file, { onSuccess: () => toast("Foto salva."), onError });
  };

  return (
    <SettingsRow
      label="Foto"
      description="Uma imagem quadrada, em PNG, JPG ou WebP, até 2 MB."
    >
      <div className="flex flex-wrap items-center gap-3">
        <PersonAvatar person={me} size="xl" />
        <input
          ref={picker}
          type="file"
          accept={IMAGE_ACCEPT}
          aria-label="Arquivo da foto"
          className="hidden"
          onChange={({ target }) => {
            pick(target.files?.[0]);
            // Permite escolher o mesmo arquivo de novo.
            target.value = "";
          }}
        />
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => picker.current?.click()}
        >
          {save.isPending
            ? "Enviando..."
            : me.avatarUrl
              ? "Trocar foto"
              : "Escolher foto"}
        </Button>
        {me.avatarUrl && (
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => {
              setProblem(null);
              remove.mutate(undefined, {
                onSuccess: () => toast("Foto removida."),
                onError,
              });
            }}
          >
            Tirar foto
          </Button>
        )}
      </div>
      {problem && (
        <p role="alert" className="mt-2 text-xs text-red">
          {problem}
        </p>
      )}
    </SettingsRow>
  );
}
