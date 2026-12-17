import type { Level } from "@/types/api";

export const LEVEL_LABELS: Record<Level, string> = {
  admin: "Admin",
  dev: "Dev",
};

export const LEVEL_OPTIONS = [
  { value: "dev", label: LEVEL_LABELS.dev },
  { value: "admin", label: LEVEL_LABELS.admin },
] as const;
