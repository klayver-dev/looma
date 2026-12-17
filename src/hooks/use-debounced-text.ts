"use client";

import { useEffect, useEffectEvent, useState } from "react";

const DELAY_MS = 300;

/**
 * Texto que a pessoa está digitando. Só avisa quando ela para, e acompanha o
 * valor de fora, como no botão Limpar.
 */
export function useDebouncedText(
  value: string,
  onCommit: (value: string) => void,
) {
  const [text, setText] = useState(value);
  const [received, setReceived] = useState(value);

  if (value !== received) {
    setReceived(value);
    setText(value);
  }

  const commit = useEffectEvent(onCommit);
  useEffect(() => {
    if (text === received) return;
    const timer = setTimeout(() => commit(text), DELAY_MS);
    return () => clearTimeout(timer);
  }, [text, received]);

  return [text, setText] as const;
}
