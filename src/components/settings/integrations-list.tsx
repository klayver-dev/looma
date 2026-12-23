"use client";

import { GithubLogo, SlackLogo } from "@/components/settings/brand-logos";
import { Tag } from "@/components/ui/chip";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const INTEGRATIONS = [
  {
    name: "GitHub",
    description: "Mostrar no Looma se a PR foi aprovada.",
    logo: GithubLogo,
    color: "bg-[#24292f]",
  },
  {
    name: "Slack",
    description: "Publicar no canal cada tarefa finalizada.",
    logo: SlackLogo,
    color: "bg-[#4a154b]",
  },
] as const;

const nothing = () => {};

/** O que o Looma ainda vai conectar (CFG-10). */
export function IntegrationsList() {
  return (
    <ul>
      {INTEGRATIONS.map(({ name, description, logo: Logo, color }) => (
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
            <Logo className="size-[22px]" />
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
