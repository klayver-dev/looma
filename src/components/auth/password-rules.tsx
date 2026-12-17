import { CheckIcon, CircleIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { PASSWORD_RULES } from "@/schemas/account-schema";

/** Requisitos da senha, marcados enquanto a pessoa digita (ACE-22). */
export function PasswordRules({ password }: { password: string }) {
  return (
    <ul
      aria-label="A senha precisa ter"
      className="grid grid-cols-[auto_auto] justify-start gap-x-[22px] gap-y-[3px] text-[13px] text-ink-soft"
    >
      {PASSWORD_RULES.map(({ label, pattern }) => {
        const done = pattern.test(password);
        const Icon = done ? CheckIcon : CircleIcon;
        return (
          <li
            key={label}
            className={cn("flex items-center gap-1.5", done && "text-green")}
          >
            <Icon aria-hidden className={done ? "size-3" : "size-2.5"} />
            {label}
            {done && <span className="sr-only">: feito</span>}
          </li>
        );
      })}
    </ul>
  );
}
