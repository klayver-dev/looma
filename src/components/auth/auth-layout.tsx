import Image from "next/image";
import type { ReactNode } from "react";

import { BrandCards } from "@/components/auth/brand-cards";
import { cn } from "@/lib/utils";

const STEPS = ["Crie sua conta", "Receba o convite do admin", "Entre no time"];

interface AuthLayoutProps {
  title: string;
  description: string;
  /** Passo do cadastro, a partir de 0. Sem ele, o painel mostra os cartões. */
  step?: number;
  children: ReactNode;
}

/**
 * Painel da marca, sempre escuro, ao lado do formulário (VIS-07). No celular ele
 * vira o topo da tela.
 */
export function AuthLayout({
  title,
  description,
  step,
  children,
}: AuthLayoutProps) {
  const showsSteps = step !== undefined;

  return (
    <div className="grid min-h-dvh flex-1 max-lg:grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-3 lg:p-3">
      <section
        aria-label="Looma"
        className={cn(
          "brand-backdrop relative flex flex-col items-center overflow-hidden px-5 pt-6 text-center text-[#f5f3f1] lg:min-h-[620px] lg:justify-end lg:rounded-3xl lg:px-8 lg:py-10",
          showsSteps ? "pb-5" : "pb-3",
        )}
      >
        {!showsSteps && <BrandCards />}
        <div className="flex flex-col items-center text-2xl font-semibold lg:mb-[22px] lg:text-3xl">
          <Image
            src="/img/logo-fundo-transparente.png"
            alt=""
            width={112}
            height={112}
            priority
            className="size-[84px] lg:size-28"
          />
          Looma
        </div>
        <h2 className="max-w-[15em] text-[30px] leading-[1.2] font-semibold text-balance max-lg:sr-only">
          {showsSteps
            ? "Comece em três passos"
            : "Suas tarefas, do início à entrega"}
        </h2>
        {showsSteps ? (
          <ol className="mt-[18px] flex w-full max-w-80 flex-col gap-[9px] text-left text-sm lg:mt-7">
            {STEPS.map((label, index) => (
              <li
                key={label}
                aria-current={index === step ? "step" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-4 py-3",
                  index === step
                    ? "bg-white font-medium text-[#18181b]"
                    : "bg-white/8 text-[#d0c9c4]",
                )}
              >
                <span
                  className={cn(
                    "grid size-[22px] shrink-0 place-items-center rounded-full text-xs font-bold",
                    index === step ? "bg-brand text-on-brand" : "bg-white/16",
                  )}
                >
                  {index + 1}
                </span>
                {label}
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2.5 max-w-[34ch] text-[15px] text-[#bdb5af] max-lg:hidden">
            Crie, acompanhe e veja quem está na frente no ranking.
          </p>
        )}
      </section>

      <main className="grid place-items-center px-5 py-7 max-lg:items-start lg:py-8">
        <div className="w-full max-w-[370px]">
          <h1 className="text-center text-2xl font-semibold">{title}</h1>
          <p className="mt-1.5 mb-[26px] text-center text-sm text-ink-soft">
            {description}
          </p>
          {children}
        </div>
      </main>
    </div>
  );
}
