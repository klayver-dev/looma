"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState, type ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Campo de senha com o botão de mostrar e esconder (ACE-20). */
export function PasswordInput({
  className,
  ...props
}: Omit<ComponentProps<"input">, "type">) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOffIcon : EyeIcon;

  return (
    <div className="relative">
      <Input
        type={visible ? "text" : "password"}
        className={cn("pr-12", className)}
        {...props}
      />
      <Button
        variant="ghost"
        size="icon-sm"
        className="absolute top-1/2 right-1 w-9 -translate-y-1/2"
        aria-label={visible ? "Esconder a senha" : "Mostrar a senha"}
        onClick={() => setVisible(!visible)}
      >
        <Icon />
      </Button>
    </div>
  );
}
