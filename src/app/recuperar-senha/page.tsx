import type { Metadata } from "next";

import { RecoveryFlow } from "@/components/auth/recovery-flow";

export const metadata: Metadata = { title: "Recuperar a senha" };

export default function RecoveryPage() {
  return <RecoveryFlow />;
}
