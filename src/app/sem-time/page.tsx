import type { Metadata } from "next";

import { AuthLayout } from "@/components/auth/auth-layout";
import { NoTeamScreen } from "@/components/auth/no-team-screen";

export const metadata: Metadata = { title: "Sem time" };

export default function NoTeamPage() {
  return (
    <AuthLayout
      title="Você ainda não está em um time"
      description="Peça ao admin para convidar o seu e-mail. O convite aparece aqui."
      step={1}
    >
      <NoTeamScreen />
    </AuthLayout>
  );
}
