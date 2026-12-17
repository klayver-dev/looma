export const THEMES = ["light", "dark", "system"] as const;

export type Theme = (typeof THEMES)[number];

export const THEME_STORAGE_KEY = "looma-theme";

/**
 * Roda antes da primeira pintura, para a tela não piscar.
 * Quem nunca escolheu fica no escuro, que já vem no HTML (CFG-07).
 */
export const themeScript = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||(t==="system"&&!matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.remove("dark")}catch(e){}`;

const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Tema na tela agora. Pode ser só uma prova, ainda não guardada (CFG-09). */
let shown: Theme = "dark";

/** Mostra o tema, sem guardar. */
export function showTheme(theme: Theme): void {
  shown = theme;
  const dark =
    theme === "dark" || (theme === "system" && matchMedia(DARK_QUERY).matches);
  document.documentElement.classList.toggle("dark", dark);
}

/** Guarda o tema neste aparelho, para a próxima abertura não piscar. */
export function rememberTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Sem espaço ou sem permissão, o tema ainda vem da conta da pessoa.
  }
}

/** Acompanha a troca de tema do aparelho. Devolve como parar. */
export function followSystemTheme(): () => void {
  const query = matchMedia(DARK_QUERY);
  const update = () => showTheme(shown);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}
