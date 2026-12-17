import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { initials } from "@/utils/initials";
import { pickColor } from "@/utils/pick-color";

const COLORS = ["#fbb07f", "#a3c4f7", "#a9dbb6", "#dfb0e8"];

const SIZES = {
  sm: "size-6 text-[9px]",
  md: "size-[34px] text-xs",
  lg: "size-12 text-[15px]",
  xl: "size-16 text-[19px]",
};

interface PersonAvatarProps {
  person: { id: string; name: string; avatarUrl: string | null };
  size?: keyof typeof SIZES;
  /** Sem cor, para quem ainda não está no time. */
  muted?: boolean;
  /** Lê o nome quando ele não aparece escrito ao lado. */
  labelled?: boolean;
  className?: string;
}

/** Foto da pessoa. Sem foto, mostra as iniciais (TEL-73). */
export function PersonAvatar({
  person,
  size = "md",
  muted = false,
  labelled = false,
  className,
}: PersonAvatarProps) {
  return (
    <Avatar
      title={person.name}
      role={labelled ? "img" : undefined}
      aria-label={labelled ? person.name : undefined}
      aria-hidden={labelled ? undefined : true}
      className={cn("after:hidden", SIZES[size], className)}
    >
      {person.avatarUrl && <AvatarImage src={person.avatarUrl} alt="" />}
      <AvatarFallback
        className={cn(
          "text-[length:inherit] font-semibold",
          muted ? "border border-line bg-panel-2 text-ink" : "text-[#1b1b1f]",
        )}
        style={
          muted ? undefined : { backgroundColor: pickColor(person.id, COLORS) }
        }
      >
        {initials(person.name)}
      </AvatarFallback>
    </Avatar>
  );
}
