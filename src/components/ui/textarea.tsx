import type { ComponentProps } from "react";

import { controlStyles } from "@/components/ui/control-styles";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        controlStyles,
        "block min-h-20 resize-y py-2 leading-[1.5]",
        className,
      )}
      {...props}
    />
  );
}
