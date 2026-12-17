"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
}

/** Liga e desliga. */
export function Switch({ onChange, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      {...props}
      onCheckedChange={(checked) => onChange(checked)}
      className="flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full border border-line bg-panel-2 px-[3px] transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-light data-checked:border-brand data-checked:bg-brand data-disabled:cursor-default data-disabled:opacity-55"
    >
      <SwitchPrimitive.Thumb className="size-4 rounded-full bg-ink-soft transition-transform data-checked:translate-x-4 data-checked:bg-on-brand motion-reduce:transition-none" />
    </SwitchPrimitive.Root>
  );
}
