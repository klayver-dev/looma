"use client";

import { Popover } from "@base-ui/react/popover";

interface HelpProps {
  children: string;
  /** O que está sendo explicado, para o leitor de tela. */
  about?: string;
}

/**
 * "?" com a explicação de um número ou termo (VIS-15).
 * É um popover, e não uma dica, porque a dica não abre no toque.
 */
export function Help({ children, about }: HelpProps) {
  return (
    <Popover.Root>
      <Popover.Trigger
        openOnHover
        delay={100}
        aria-label={about ? `Ajuda: ${about}` : "Ajuda"}
        className="relative inline-grid size-4 shrink-0 cursor-help place-items-center rounded-full border border-ink-soft align-[2px] text-[10px] leading-none font-semibold text-ink-soft outline-none after:absolute after:-inset-2.5 hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-light data-popup-open:border-ink data-popup-open:text-ink"
      >
        ?
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="top" sideOffset={8} className="z-70">
          <Popover.Popup
            initialFocus={false}
            className="max-w-[min(300px,calc(100vw-16px))] rounded-[10px] bg-ink px-[13px] py-2.5 text-[13px] leading-[1.45] font-normal text-page outline-none"
          >
            <Popover.Description>{children}</Popover.Description>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
