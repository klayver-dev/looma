import type { Metadata } from "next";

import { ExampleSwitcher } from "@/components/layout/example-switcher";
import { EmptyState } from "@/components/ui/panel";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <main className="mx-auto grid w-full max-w-sm gap-4 p-6">
      <h1 className="text-[22px] font-semibold">Entrar</h1>
      <EmptyState>Esta tela está a caminho.</EmptyState>
      <ExampleSwitcher />
    </main>
  );
}
