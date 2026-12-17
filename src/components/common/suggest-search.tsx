"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { SearchIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Highlight } from "@/components/common/highlight";
import { controlStyles } from "@/components/ui/control-styles";
import { cn } from "@/lib/utils";

export interface Suggestion {
  id: string;
  title: string;
  detail: string;
  leading?: ReactNode;
  trailing?: ReactNode;
}

interface SuggestSearchProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  /** `undefined` enquanto carrega. */
  suggestions: readonly Suggestion[] | undefined;
  /** Linha acima das sugestões, como "3 tarefas". */
  summary: string;
  onPick: (id: string) => void;
  className?: string;
}

/** Busca que mostra sugestões enquanto a pessoa digita (VIS-16). */
export function SuggestSearch({
  label,
  placeholder,
  value,
  onChange,
  suggestions,
  summary,
  onPick,
  className,
}: SuggestSearchProps) {
  return (
    <div className={cn("relative min-w-0", className)}>
      <SearchIcon
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-[18px] -translate-y-1/2 text-ink-soft"
      />
      <Autocomplete.Root
        mode="none"
        items={suggestions ?? []}
        value={value}
        onValueChange={(next, { reason }) => {
          // Escolher uma sugestão abre o item, sem trocar o texto da busca.
          if (reason !== "item-press") onChange(next);
        }}
        itemToStringValue={({ title }) => title}
      >
        <Autocomplete.Input
          type="search"
          aria-label={label}
          placeholder={placeholder}
          className={cn(controlStyles, "h-[38px] rounded-full pl-[39px]")}
        />
        {value.trim() !== "" && suggestions && (
          <Autocomplete.Portal>
            <Autocomplete.Positioner
              align="start"
              sideOffset={6}
              className="z-50 w-(--anchor-width) min-w-[min(420px,calc(100vw-32px))]"
            >
              <Autocomplete.Popup className="max-h-[min(380px,var(--available-height))] overflow-y-auto rounded-[14px] border border-line bg-panel p-1.5 text-sm text-ink shadow-lg outline-none">
                <p className="px-2.5 py-[7px] text-xs text-ink-soft">
                  {summary}
                </p>
                <Autocomplete.List>
                  {(suggestion: Suggestion) => (
                    <Autocomplete.Item
                      key={suggestion.id}
                      value={suggestion}
                      onClick={() => onPick(suggestion.id)}
                      className="flex cursor-pointer items-center gap-3 rounded-[10px] px-2.5 py-2 outline-none select-none data-highlighted:bg-panel-2"
                    >
                      {suggestion.leading}
                      <span className="min-w-0 flex-1">
                        <span className="block leading-[1.35] font-medium wrap-anywhere">
                          <Highlight text={suggestion.title} search={value} />
                        </span>
                        <span className="block text-xs text-ink-soft wrap-anywhere">
                          <Highlight text={suggestion.detail} search={value} />
                        </span>
                      </span>
                      {suggestion.trailing}
                    </Autocomplete.Item>
                  )}
                </Autocomplete.List>
              </Autocomplete.Popup>
            </Autocomplete.Positioner>
          </Autocomplete.Portal>
        )}
      </Autocomplete.Root>
    </div>
  );
}
