import type { Metadata } from "next";

import { DaysOffSection } from "@/components/settings/days-off-section";
import { SettingsPage } from "@/components/settings/settings-page";
import { StreakForm } from "@/components/settings/streak-form";

export const metadata: Metadata = { title: "Foguinho" };

export default function StreakSettingsPage() {
  return (
    <SettingsPage
      title="Foguinho"
      description="A meta para manter o fogo aceso no ranking. Vale para todo o time."
    >
      <StreakForm />
      <DaysOffSection />
    </SettingsPage>
  );
}
