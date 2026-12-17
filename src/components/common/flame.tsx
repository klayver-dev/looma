"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";
import { drawFlame } from "@/utils/draw-flame";

const FRAME_MS = 28;

interface FlameProps {
  size?: "sm" | "lg";
  /** Fogo apagado, para a sequência zerada. */
  off?: boolean;
  className?: string;
}

/** Fogo que queima de verdade (TEL-65). Sem animações no aparelho, para (TEL-67). */
export function Flame({ size = "sm", off = false, className }: FlameProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const image = new Image();
    // Cada fogo começa em um ponto, para não balançarem juntos.
    const offset = Math.random() * 9;
    let frame = 0;
    let last = 0;

    const step = (ms: number) => {
      if (ms - last > FRAME_MS) {
        last = ms;
        drawFlame(canvas, image, ms / 1000 + offset, size === "lg");
      }
      frame = requestAnimationFrame(step);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (off || still.matches) drawFlame(canvas, image, null, size === "lg");
      else frame = requestAnimationFrame(step);
    };

    image.onload = start;
    image.src = "/img/fogo-fundo-transparente.png";
    still.addEventListener("change", start);
    return () => {
      image.onload = null;
      cancelAnimationFrame(frame);
      still.removeEventListener("change", start);
    };
  }, [off, size]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={cn(
        "pointer-events-none block shrink-0",
        size === "lg" ? "h-[158px] w-[132px]" : "-mt-[5px] h-[31px] w-[26px]",
        off && "opacity-45 grayscale",
        className,
      )}
    />
  );
}
