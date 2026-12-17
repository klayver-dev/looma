"use client";

import { useId, type ReactNode } from "react";

const ROW =
  "grid items-start gap-x-8 gap-y-3 border-b border-line py-5 @min-[640px]:grid-cols-[minmax(180px,250px)_minmax(0,1fr)]";

interface SettingsRowProps {
  label: string;
  description: string;
  children: ReactNode;
}

/** Um ajuste: o nome e a explicação de um lado, o controle do outro. */
export function SettingsRow({
  label,
  description,
  children,
}: SettingsRowProps) {
  return (
    <div role="group" aria-label={label} className={ROW}>
      <div>
        <strong className="font-semibold">{label}</strong>
        <p className="mt-0.5 text-[13px] text-ink-soft">{description}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

interface SettingsFieldProps {
  label: string;
  description: string;
  error?: string;
  children: (control: {
    id: string;
    "aria-invalid": boolean | undefined;
    "aria-describedby": string;
  }) => ReactNode;
}

/** Um ajuste que é um campo de formulário, com o erro embaixo dele. */
export function SettingsField({
  label,
  description,
  error,
  children,
}: SettingsFieldProps) {
  const id = useId();
  return (
    <div className={ROW}>
      <div>
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <p
          id={`${id}-description`}
          className="mt-0.5 text-[13px] text-ink-soft"
        >
          {description}
        </p>
      </div>
      <div className="max-w-[420px] min-w-0">
        {children({
          id,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${id}-error` : `${id}-description`,
        })}
        {error && (
          <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-red">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

/** Erro geral e botões do fim da seção. */
export function SettingsActions({
  error,
  children,
}: {
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <div className="pt-[18px]">
      {error && (
        <p role="alert" className="mb-3 text-right text-[13px] text-red">
          {error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2.5">{children}</div>
    </div>
  );
}
