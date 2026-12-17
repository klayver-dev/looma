import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

// Medidas do Figma: Componentes, quadro Ações.
const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-[7px] rounded-[9px] border border-transparent font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-light disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[17px]",
  {
    variants: {
      variant: {
        default:
          "border-brand bg-brand font-semibold text-on-brand hover:border-brand-light hover:bg-brand-light",
        outline: "border-line bg-panel text-ink hover:border-ink-soft",
        success:
          "border-green bg-green font-semibold text-on-green hover:brightness-110",
        destructive:
          "border-red bg-red font-semibold text-page hover:brightness-110",
        "destructive-outline": "border-red bg-panel text-red hover:bg-red/10",
        ghost:
          "text-ink-soft hover:bg-panel-2 hover:text-ink aria-expanded:bg-panel-2 aria-expanded:text-ink",
        link: "text-ink underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-3.5 text-sm",
        sm: "h-8 px-2.5 text-[13px]",
        lg: "h-[46px] px-3.5 text-[15px]",
        icon: "size-[38px] [&_svg:not([class*='size-'])]:size-5",
        "icon-sm": "size-8 [&_svg:not([class*='size-'])]:size-5",
        text: "h-auto rounded-sm p-0 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
