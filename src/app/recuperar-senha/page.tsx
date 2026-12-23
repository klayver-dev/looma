import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { RecoveryFlow } from "@/components/auth/recovery-flow";
import { FEATURES } from "@/lib/features";

export const metadata: Metadata = { title: "Recuperar a senha" };

export default function RecoveryPage() {
  if (!FEATURES.passwordRecovery) notFound();
  return <RecoveryFlow />;
}
