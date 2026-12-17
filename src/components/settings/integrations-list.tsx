"use client";

import { GitPullRequestIcon, HashIcon, MessageCircleIcon } from "lucide-react";

import { Tag } from "@/components/ui/chip";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const INTEGRATIONS = [
  {
    name: "GitHub",
    description: "Mostrar no Looma se a PR foi aprovada.",
    icon: GitPullRequestIcon,
    color: "bg-[#2f6feb]",
  },
  {
    name: "WhatsApp",
    description: "Receber avisos e confirmar a conta.",
    icon: MessageCircleIcon,
    color: "bg-[#1f9d55]",
  },
  {
    name: "Slack",
    description: "Publicar no canal cada tarefa finalizada.",
    icon: HashIcon,
    color: "bg-[#8e44ad]",
  },
] as const;

const nothing = () => {};

/** O que o Looma vai conectar. Na primeira versão, nada conecta (CFG-10). */
export function IntegrationsList() {
  return (
    <ul>
      {INTEGRATIONS.map(({ name, description, icon: Icon, color }) => (
        <li
          key={name}
          className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3.5 border-b border-line py-4"
        >
          <span
            className={cn(
              "grid size-10 place-items-center rounded-[10px] text-white",
              color,
            )}
          >
            <Icon aria-hidden strokeWidth={1.7} className="size-5" />
          </span>
          <div className="min-w-0">
            <span className="flex flex-wrap items-center gap-2">
              <strong className="font-semibold">{name}</strong>
              <Tag>Em breve</Tag>
            </span>
            <p className="text-[13px] text-ink-soft">{description}</p>
          </div>
          <Switch
            checked={false}
            onChange={nothing}
            disabled
            aria-label={`${name}, em breve`}
          />
        </li>
      ))}
    </ul>
  );
}
