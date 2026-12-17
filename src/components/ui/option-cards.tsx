import type { LucideIcon } from "lucide-react";
import { useId } from "react";

interface OptionCardsProps<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string; icon: LucideIcon }[];
  onChange: (value: T) => void;
}

/** Duas opções lado a lado, em cartões com a bolinha de escolher. */
export function OptionCards<T extends string>({
  label,
  value,
  options,
  onChange,
}: OptionCardsProps<T>) {
  const name = useId();

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-[13px] font-medium">{label}</legend>
      <div className="grid grid-cols-2 gap-2.5">
        {options.map(({ value: option, label: text, icon: Icon }) => (
          <label
            key={option}
            className="flex min-h-[46px] cursor-pointer items-center gap-[9px] rounded-[10px] border border-line bg-panel px-3 text-sm has-checked:border-brand has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-light"
          >
            <Icon aria-hidden className="size-[18px] text-ink-soft" />
            {text}
            <input
              type="radio"
              name={name}
              value={option}
              checked={option === value}
              onChange={() => onChange(option)}
              className="ml-auto size-4 accent-brand outline-none"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
