"use client";

import { ImageIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { IMAGE_ACCEPT, imageProblem } from "@/utils/image-file";
import { readDataUrl } from "@/utils/read-data-url";

/** Logo escolhida no formulário, com a imagem para mostrar antes de enviar. */
export interface PickedLogo {
  file: File | null;
  url: string | null;
}

interface LogoFieldProps {
  value: PickedLogo;
  onChange: (logo: PickedLogo) => void;
}

/** Escolha da logo do projeto (PRJ-12). */
export function LogoField({ value, onChange }: LogoFieldProps) {
  const [problem, setProblem] = useState<string | null>(null);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const reason = imageProblem(file);
    setProblem(reason);
    if (!reason) onChange({ file, url: await readDataUrl(file) });
  };

  return (
    <div className="text-[13px] max-sm:max-w-[130px]">
      <label className="relative flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-[18px] border border-dashed border-ink-soft text-ink-soft hover:border-brand hover:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-light">
        <input
          type="file"
          accept={IMAGE_ACCEPT}
          aria-label="Logo do projeto"
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={({ target }) => {
            void pick(target.files?.[0]);
            // Permite escolher o mesmo arquivo de novo.
            target.value = "";
          }}
        />
        {value.url ? (
          // A prévia é local, e a logo salva vem da API com sessão.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value.url}
            alt="Logo escolhida"
            className="size-full bg-white object-contain"
          />
        ) : (
          <>
            <ImageIcon aria-hidden className="size-5" />
            Escolher logo
          </>
        )}
      </label>
      {problem ? (
        <p role="alert" className="mt-2 text-red">
          {problem}
        </p>
      ) : (
        <p className="mt-2 text-ink-soft">
          Opcional. PNG, JPG ou WebP, até 2 MB.
        </p>
      )}
      {value.url && (
        <Button
          variant="link"
          size="text"
          className="mt-1 text-ink-soft"
          onClick={() => {
            setProblem(null);
            onChange({ file: null, url: null });
          }}
        >
          Remover logo
        </Button>
      )}
    </div>
  );
}
