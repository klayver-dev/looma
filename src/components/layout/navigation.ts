import {
  ClockIcon,
  FolderIcon,
  GitPullRequestArrowIcon,
  LayoutDashboardIcon,
  ListChecksIcon,
  Settings2Icon,
  TrophyIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

import { ROUTES } from "@/lib/routes";

export interface NavigationItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Número ao lado do nome. */
  counter?: "myTasks" | "candidates";
}

/** Telas de todo mundo, na ordem do menu (TEL-76). */
export const mainItems = (isAdmin: boolean): NavigationItem[] => [
  { href: ROUTES.dashboard, label: "Dashboard", icon: LayoutDashboardIcon },
  {
    href: ROUTES.tasks,
    label: "Tarefas",
    icon: ListChecksIcon,
    counter: "myTasks",
  },
  { href: ROUTES.pullRequests, label: "PRs", icon: GitPullRequestArrowIcon },
  { href: ROUTES.ranking, label: "Ranking", icon: TrophyIcon },
  {
    href: ROUTES.time,
    label: isAdmin ? "Tempo" : "Meu tempo",
    icon: ClockIcon,
  },
];

/** Telas só do admin (TEL-47 e TEL-55). */
export const ADMIN_ITEMS: NavigationItem[] = [
  {
    href: ROUTES.team,
    label: "Time",
    icon: UsersIcon,
    counter: "candidates",
  },
  { href: ROUTES.projects, label: "Projetos", icon: FolderIcon },
];

export const SETTINGS_ITEM: NavigationItem = {
  href: ROUTES.settings,
  label: "Configurações",
  icon: Settings2Icon,
};

/** A página de uma pessoa também acende o Time, por exemplo. */
export function isCurrent(href: string, pathname: string) {
  if (href === ROUTES.dashboard) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
