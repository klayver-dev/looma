"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { CheckIcon, ChevronDownIcon, SearchIcon } from "lucide-react";
import type { ReactNode } from "react";

import { controlStyles } from "@/components/ui/control-styles";
import { cn } from "@/lib/utils";

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface SelectProps<T extends string> {
  value: T | "";
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  /** Destaca a seleção quando ela está filtrando algo. */
  highlighted?: boolean;
  disabled?: boolean;
  size?: "default" | "sm";
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

/** Acima disso, a lista ganha um campo de busca (VIS-10). */
const SEARCH_THRESHOLD = 8;

const triggerStyles =
  "flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-full border border-line bg-panel pr-2.5 pl-4 text-left text-ink transition-colors outline-none hover:border-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-light disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-red data-popup-open:border-brand";
const popupStyles =
  "max-w-[min(340px,calc(100vw-16px))] min-w-(--anchor-width) rounded-xl border border-line bg-panel p-[5px] text-sm text-ink shadow-lg outline-none";
const listStyles =
  "max-h-[min(280px,var(--available-height))] overflow-y-auto outline-none";
const itemStyles =
  "relative flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg py-2 pr-9 pl-[11px] outline-none select-none data-highlighted:bg-panel-2 data-selected:font-medium";
const indicatorStyles = "absolute right-2.5 text-brand [&_svg]:size-4";

/** Campo de escolha padrão do Looma: nunca abre a lista do navegador (VIS-09). */
export function Select<T extends string>({
  value,
  options,
  onChange,
  placeholder = "Selecione",
  highlighted = false,
  size = "default",
  className,
  disabled,
  ...control
}: SelectProps<T>) {
  const selected = options.find((option) => option.value === value) ?? null;
  const triggerClass = cn(
    triggerStyles,
    size === "sm" ? "h-[34px] text-[13px]" : "h-[38px] text-sm",
    highlighted && "border-brand bg-brand/10",
    className,
  );
  const content = (
    <span className="flex min-w-0 items-center gap-2">
      {selected?.icon}
      <span className="truncate">{selected?.label ?? placeholder}</span>
    </span>
  );
  const chevron = (
    <ChevronDownIcon aria-hidden className="size-4 shrink-0 text-ink-soft" />
  );

  if (options.length > SEARCH_THRESHOLD) {
    return (
      <Combobox.Root
        items={options}
        value={selected}
        onValueChange={(option) => option && onChange(option.value)}
        isItemEqualToValue={(a, b) => a.value === b.value}
        disabled={disabled}
      >
        <Combobox.Trigger className={triggerClass} {...control}>
          {content}
          {chevron}
        </Combobox.Trigger>
        <Combobox.Portal>
          <Combobox.Positioner className="z-60" sideOffset={6} align="start">
            <Combobox.Popup className={popupStyles} aria-label={placeholder}>
              <div className="relative mb-[5px]">
                <SearchIcon
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-soft"
                />
                <Combobox.Input
                  placeholder="Buscar"
                  aria-label="Buscar na lista"
                  className={cn(controlStyles, "h-[38px] rounded-lg pl-9")}
                />
              </div>
              <Combobox.Empty>
                <p className="px-[11px] py-2 text-ink-soft">
                  Nada com esse nome.
                </p>
              </Combobox.Empty>
              <Combobox.List className={listStyles}>
                {(option: SelectOption<T>) => (
                  <Combobox.Item
                    key={option.value}
                    value={option}
                    className={itemStyles}
                  >
                    {option.icon}
                    {option.label}
                    <Combobox.ItemIndicator className={indicatorStyles}>
                      <CheckIcon />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    );
  }

  return (
    <SelectPrimitive.Root
      items={options}
      value={selected?.value ?? null}
      onValueChange={(next) => next !== null && onChange(next)}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger className={triggerClass} {...control}>
        {content}
        {chevron}
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner
          className="z-60"
          sideOffset={6}
          align="start"
          alignItemWithTrigger={false}
        >
          <SelectPrimitive.Popup className={popupStyles}>
            <SelectPrimitive.List className={listStyles}>
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  className={itemStyles}
                >
                  {option.icon}
                  <SelectPrimitive.ItemText>
                    {option.label}
                  </SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className={indicatorStyles}>
                    <CheckIcon />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
