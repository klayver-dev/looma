import { SearchIcon } from "lucide-react";
import type { ComponentProps } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type SearchInputProps = Omit<ComponentProps<"input">, "type"> & {
  "aria-label": string;
};

export function SearchInput({ className, ...props }: SearchInputProps) {
  return (
    <div className={cn("relative min-w-0", className)}>
      <SearchIcon
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-[18px] -translate-y-1/2 text-ink-soft"
      />
      <Input
        type="search"
        autoComplete="off"
        className="rounded-full pl-[39px]"
        {...props}
      />
    </div>
  );
}
