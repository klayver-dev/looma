import { isIosDevice } from "@/utils/device";

/** Evento do Chrome e do Edge, ainda fora dos tipos do TypeScript. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** `prompt`: o navegador instala. `ios`: a pessoa instala pelo menu. */
export type InstallMode = "hidden" | "prompt" | "ios";

const DISMISSED_KEY = "looma:install-dismissed-at";
const DISMISSED_FOR = 30 * 24 * 60 * 60 * 1000;

let mode: InstallMode = "hidden";
let promptEvent: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function setMode(next: InstallMode) {
  mode = next;
  listeners.forEach((listener) => listener());
}

function isInstalled() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && navigator.standalone === true)
  );
}

// O armazenamento pode estar bloqueado no navegador. Nesse caso, a dispensa
// só não é lembrada entre as visitas.
function wasDismissed() {
  try {
    const dismissedAt = Number(localStorage.getItem(DISMISSED_KEY));
    return Date.now() - dismissedAt < DISMISSED_FOR;
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    localStorage.setItem(DISMISSED_KEY, String(Date.now()));
  } catch {}
}

export function dismissInstall() {
  rememberDismissal();
  setMode("hidden");
}

export async function promptInstall() {
  const event = promptEvent;
  if (!event) return;

  // O navegador só deixa usar cada evento uma vez.
  promptEvent = null;
  setMode("hidden");
  await event.prompt();
  const { outcome } = await event.userChoice;
  if (outcome === "dismissed") rememberDismissal();
}

export function subscribeToInstall(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getInstallMode = () => mode;

// Escuta ao carregar o módulo, porque o evento pode vir antes da tela montar.
if (typeof window !== "undefined" && !isInstalled()) {
  window.addEventListener("beforeinstallprompt", (event) => {
    // Evita a barra do navegador, que apareceria junto com o nosso convite.
    event.preventDefault();
    if (wasDismissed()) return;
    promptEvent = event as BeforeInstallPromptEvent;
    setMode("prompt");
  });

  window.addEventListener("appinstalled", () => {
    promptEvent = null;
    setMode("hidden");
  });

  if (isIosDevice(navigator) && !wasDismissed()) mode = "ios";
}
