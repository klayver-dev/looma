import { cn } from "@/lib/utils";
import { pickColor } from "@/utils/pick-color";

const COLORS = [
  "#f7b98b",
  "#a9d8b8",
  "#aebff5",
  "#e5b1d3",
  "#f0dc8c",
  "#9fd6dc",
];

const SIZES = {
  sm: "size-[22px] rounded-md text-[11px]",
  md: "size-[34px] rounded-[9px] text-sm",
  lg: "size-[46px] rounded-xl text-lg",
  xl: "size-[68px] rounded-[17px] text-[27px]",
};

interface ProjectLogoProps {
  project: { id: string; name: string; logoUrl: string | null };
  size?: keyof typeof SIZES;
  className?: string;
}

/** Logo do projeto. Sem logo, mostra a primeira letra do nome (PRJ-12). */
export function ProjectLogo({
  project,
  size = "md",
  className,
}: ProjectLogoProps) {
  const style = cn("shrink-0", SIZES[size], className);

  if (project.logoUrl)
    return (
      // A logo vem da API com sessão, então não passa pelo otimizador do Next.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={project.logoUrl}
        alt=""
        className={cn(style, "border border-line bg-white object-contain")}
      />
    );

  return (
    <span
      aria-hidden
      className={cn(
        style,
        "grid place-items-center font-semibold text-[#1b1b1f]",
      )}
      style={{ backgroundColor: pickColor(project.id, COLORS) }}
    >
      {Array.from(project.name.trim())[0]?.toUpperCase()}
    </span>
  );
}
