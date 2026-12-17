import type { Metadata } from "next";
import Image from "next/image";

import { ReconnectButton } from "@/components/common/reconnect-button";

export const metadata: Metadata = {
  title: "Sem conexão",
  robots: { index: false },
};

export default function OfflinePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
      {/* Sem otimização: este endereço é o que fica guardado para uso offline. */}
      <Image
        src="/icons/icon-192.png"
        alt="Looma"
        width={96}
        height={96}
        unoptimized
      />
      <div className="flex max-w-xs flex-col gap-2">
        <h1 className="text-xl font-semibold">Você está sem conexão</h1>
        <p className="text-muted-foreground">
          O Looma precisa de internet para mostrar as suas tarefas. Quando a
          conexão voltar, a página abre sozinha.
        </p>
      </div>
      <ReconnectButton />
    </main>
  );
}
