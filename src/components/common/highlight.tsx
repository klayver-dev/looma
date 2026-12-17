import { normalize } from "@/utils/text";

/** Marca no texto o pedaço que a pessoa buscou. */
export function Highlight({ text, search }: { text: string; search: string }) {
  const wanted = normalize(search);
  const start = wanted ? normalize(text).indexOf(wanted) : -1;
  if (start < 0) return text;

  const end = start + wanted.length;
  return (
    <>
      {text.slice(0, start)}
      <mark className="rounded-[3px] bg-brand/26 text-inherit">
        {text.slice(start, end)}
      </mark>
      {text.slice(end)}
    </>
  );
}
