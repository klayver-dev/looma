import { LockKeyholeIcon, UserIcon, type LucideIcon } from "lucide-react";

import { ROUTES } from "@/lib/routes";

export interface SettingsSection {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Outras palavras que a busca também encontra. */
  keywords: string;
  adminOnly?: boolean;
}

/** Seções de Configurações, na ordem do menu (CFG-06). */
export const SETTINGS_SECTIONS: readonly SettingsSection[] = [
  {
    href: ROUTES.settings,
    label: "Meu perfil",
    icon: UserIcon,
    keywords: "foto nome e-mail whatsapp",
  },
  {
    href: ROUTES.settingsPassword,
    label: "Senha",
    icon: LockKeyholeIcon,
    keywords: "segurança",
  },
];
