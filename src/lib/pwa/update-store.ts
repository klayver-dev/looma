/**
 * `ready`: a versão nova foi baixada e espera a pessoa aceitar.
 * `reload`: outra aba aceitou, e esta ainda mostra a versão antiga.
 */
export type UpdateStatus = "none" | "ready" | "reload";

const CHECK_INTERVAL = 60 * 60 * 1000;

let status: UpdateStatus = "none";
let waiting: ServiceWorker | null = null;
let accepted = false;
let started = false;
const listeners = new Set<() => void>();

function setStatus(next: UpdateStatus) {
  status = next;
  listeners.forEach((listener) => listener());
}

function watch(registration: ServiceWorkerRegistration) {
  const offer = (worker: ServiceWorker | null) => {
    // Sem controller é a primeira instalação, e não uma atualização.
    if (!worker || !navigator.serviceWorker.controller) return;
    waiting = worker;
    setStatus("ready");
  };

  offer(registration.waiting);
  registration.addEventListener("updatefound", () => {
    const worker = registration.installing;
    worker?.addEventListener("statechange", () => {
      if (worker.state === "installed") offer(worker);
    });
  });

  // App instalado pode ficar dias aberto: procura versão nova ao voltar para
  // ele e de hora em hora. Sem conexão, tenta de novo na próxima vez.
  const check = () => {
    if (document.visibilityState === "visible") {
      registration.update().catch(() => {});
    }
  };
  document.addEventListener("visibilitychange", check);
  setInterval(check, CHECK_INTERVAL);
}

export async function startServiceWorker() {
  if (started || !("serviceWorker" in navigator)) return;
  started = true;

  if (process.env.NODE_ENV !== "production") {
    // Um service worker de build antigo no mesmo endereço serviria arquivos velhos.
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((item) => item.unregister()));
    return;
  }

  let hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (accepted) {
      window.location.reload();
    } else if (hadController) {
      // Recarregar sozinho poderia apagar o que está sendo preenchido aqui.
      setStatus("reload");
    }
    hadController = true;
  });

  try {
    watch(
      await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
        updateViaCache: "none",
      }),
    );
  } catch (error) {
    // O app funciona sem ele, só não abre a tela de "sem conexão".
    console.error("Não foi possível registrar o service worker.", error);
  }
}

export function applyUpdate() {
  if (status === "reload" || !waiting) {
    window.location.reload();
    return;
  }
  accepted = true;
  waiting.postMessage({ type: "SKIP_WAITING" });
}

/** Esconde o aviso. A versão nova entra quando o app for fechado e aberto. */
export function postponeUpdate() {
  setStatus("none");
}

export function subscribeToUpdate(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getUpdateStatus = () => status;
