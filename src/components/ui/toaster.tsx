"use client";

import { Toaster as Sonner } from "sonner";

/** Avisos curtos de "deu certo". No celular, ficam acima da barra inferior. */
export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      duration={4000}
      offset={{ bottom: 22 }}
      mobileOffset={{
        bottom: "calc(84px + env(safe-area-inset-bottom))",
        left: 0,
        right: 0,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "mx-auto flex w-fit max-w-[calc(100vw-32px)] items-center gap-2.5 rounded-[10px] bg-ink px-4 py-2.5 font-sans text-sm text-page shadow-lg [&_[data-icon]]:hidden",
          actionButton:
            "cursor-pointer rounded-md font-semibold underline underline-offset-2",
        },
      }}
    />
  );
}
