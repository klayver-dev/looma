import { useSyncExternalStore } from "react";

import {
  dismissInstall,
  getInstallState,
  INITIAL_INSTALL_STATE,
  promptInstall,
  subscribeToInstall,
} from "@/lib/pwa/install-store";

const getServerState = () => INITIAL_INSTALL_STATE;

export function useInstallPrompt() {
  const state = useSyncExternalStore(
    subscribeToInstall,
    getInstallState,
    getServerState,
  );

  return { ...state, install: promptInstall, dismiss: dismissInstall };
}
