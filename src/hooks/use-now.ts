"use client";

import { useEffect, useState } from "react";

/** Hora atual, que anda sozinha. Usada nos tempos que estão contando. */
export function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  return now;
}
