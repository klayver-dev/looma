"use client";

import { useEffect } from "react";

import {
  followSystemTheme,
  rememberTheme,
  showTheme,
  type Theme,
} from "@/lib/theme/theme";

/** Aplica o tema que a pessoa guardou (CFG-07). */
export function useTheme(saved: Theme): void {
  useEffect(() => {
    showTheme(saved);
    rememberTheme(saved);
  }, [saved]);

  useEffect(followSystemTheme, []);
}

/** Mostra um tema enquanto a tela está aberta e volta ao guardado ao sair. */
export function useThemePreview(theme: Theme, saved: Theme): void {
  useEffect(() => {
    showTheme(theme);
    return () => showTheme(saved);
  }, [theme, saved]);
}
