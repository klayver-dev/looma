import type { Metadata } from "next";

import { ProfileForm } from "@/components/settings/profile-form";
import { SettingsPage } from "@/components/settings/settings-page";

export const metadata: Metadata = { title: "Meu perfil" };

export default function ProfilePage() {
  return (
    <SettingsPage title="Meu perfil" description="Seus dados no Looma.">
      <ProfileForm />
    </SettingsPage>
  );
}
