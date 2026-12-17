import { useEffect, useSyncExternalStore } from "react";

import {
  applyUpdate,
  getUpdateStatus,
  postponeUpdate,
  startServiceWorker,
  subscribeToUpdate,
  type UpdateStatus,
} from "@/lib/pwa/update-store";

const getServerStatus = (): UpdateStatus => "none";

/** Registra o service worker e acompanha se há versão nova. */
export function useAppUpdate() {
  const status = useSyncExternalStore(
    subscribeToUpdate,
    getUpdateStatus,
    getServerStatus,
  );

  useEffect(() => {
    void startServiceWorker();
  }, []);

  return { status, update: applyUpdate, postpone: postponeUpdate };
}
