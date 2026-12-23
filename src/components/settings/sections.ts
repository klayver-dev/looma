import {
  DownloadIcon,
  FlameIcon,
  LockKeyholeIcon,
  PlugIcon,
  SparklesIcon,
  TagIcon,
  UserIcon,
  type LucideIcon,
} from "lucide-react";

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
  {
    href: ROUTES.settingsAppearance,
    label: "Aparência",
    icon: SparklesIcon,
    keywords: "tema claro escuro menu tabela kanban lista cartões",
  },
  {
    href: ROUTES.settingsInstall,
    label: "Instalar",
    icon: DownloadIcon,
    keywords: "aplicativo app celular computador tela inicial baixar",
  },
  {
    href: ROUTES.settingsStreak,
    label: "Foguinho",
    icon: FlameIcon,
    keywords:
      "meta sequência ranking dia semana tarefas feriados férias folgas",
    adminOnly: true,
  },
  {
    href: ROUTES.settingsStatuses,
    label: "Status",
    icon: TagIcon,
    keywords: "cor nome criar coluna kanban",
    adminOnly: true,
  },
  {
    href: ROUTES.settingsIntegrations,
    label: "Integrações",
    icon: PlugIcon,
    keywords: "claude github slack conectar chat chave",
    adminOnly: true,
  },
];
