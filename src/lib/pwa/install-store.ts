import { isIosDevice } from "@/utils/device";

/** Evento do Chrome e do Edge, ainda fora dos tipos do TypeScript. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * `prompt`: o navegador instala. `ios`: a pessoa instala pelo Compartilhar.
 * `manual`: o navegador não ofereceu, então só dá pelo menu dele.
 */
export type InstallMode = "installed" | "prompt" | "ios" | "manual";

export interface InstallState {
  mode: InstallMode;
  /** O convite que aparece sozinho. Dispensado, ele some e o `mode` fica. */
  invited: boolean;
}

const DISMISSED_KEY = "looma:install-dismissed-at";
const DISMISSED_FOR = 30 * 24 * 60 * 60 * 1000;

export const INITIAL_INSTALL_STATE: InstallState = {
  mode: "manual",
  invited: false,
};

let state = INITIAL_INSTALL_STATE;
let promptEvent: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function setState(next: InstallState) {
  state = next;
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
  setState({ ...state, invited: false });
}

export async function promptInstall() {
  const event = promptEvent;
  if (!event) return;

  // O navegador só deixa usar cada evento uma vez.
  promptEvent = null;
  setState({ ...state, invited: false });
  await event.prompt();
  const { outcome } = await event.userChoice;
  if (outcome === "dismissed") rememberDismissal();
  setState({
    mode: outcome === "accepted" ? "installed" : "manual",
    invited: false,
  });
}

export function subscribeToInstall(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getInstallState = () => state;

// Escuta ao carregar o módulo, porque o evento pode vir antes da tela montar.
if (typeof window !== "undefined" && isInstalled()) {
  state = { mode: "installed", invited: false };
} else if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    // Evita a barra do navegador, que apareceria junto com o nosso convite.
    event.preventDefault();
    // Mesmo dispensado, o evento fica guardado para Configurações (CFG-15).
    promptEvent = event as BeforeInstallPromptEvent;
    setState({ mode: "prompt", invited: !wasDismissed() });
  });

  window.addEventListener("appinstalled", () => {
    promptEvent = null;
    setState({ mode: "installed", invited: false });
  });

  if (isIosDevice(navigator)) state = { mode: "ios", invited: !wasDismissed() };
}
