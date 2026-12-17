import { useSyncExternalStore } from "react";

import {
  dismissInstall,
  getInstallMode,
  promptInstall,
  subscribeToInstall,
  type InstallMode,
} from "@/lib/pwa/install-store";

const getServerMode = (): InstallMode => "hidden";

export function useInstallPrompt() {
  const mode = useSyncExternalStore(
    subscribeToInstall,
    getInstallMode,
    getServerMode,
  );

  return { mode, install: promptInstall, dismiss: dismissInstall };
}
