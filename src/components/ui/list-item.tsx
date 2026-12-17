import type { ReactNode } from "react";

interface ListItemProps {
  title: ReactNode;
  detail?: ReactNode;
  /** Foto ou logo, à esquerda. */
  leading?: ReactNode;
  /** Etiqueta ou número, à direita. */
  trailing?: ReactNode;
  onClick: () => void;
}

/** Linha clicável das listas curtas, como as do Dashboard. */
export function ListItem({
  title,
  detail,
  leading,
  trailing,
  onClick,
}: ListItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full cursor-pointer flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-line px-1 py-2.5 text-left outline-none first-of-type:border-t-0 focus-visible:outline-2 focus-visible:outline-brand-light"
    >
      {leading}
      {/* Sem espaço para o texto, a etiqueta desce para a linha de baixo. */}
      <span className="min-w-0 flex-[1_1_190px]">
        <span className="block leading-[1.35] font-medium wrap-anywhere group-hover:underline">
          {title}
        </span>
        {detail && (
          <span className="block text-xs text-ink-soft">{detail}</span>
        )}
      </span>
      {trailing}
    </button>
  );
}
