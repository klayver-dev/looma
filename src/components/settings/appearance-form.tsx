"use client";

import { useState } from "react";
import { toast } from "sonner";

import {
  PreviewOptions,
  RowsPreview,
  ScreenPreview,
} from "@/components/settings/preview-options";
import {
  SettingsActions,
  SettingsRow,
} from "@/components/settings/settings-row";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useSession } from "@/contexts/session-context";
import { useSavePreferences } from "@/hooks/session/use-session-mutations";
import { useThemePreview } from "@/hooks/use-theme";
import { errorMessage } from "@/services/api/api-error";
import type { Preferences } from "@/types/api";

const THEME_OPTIONS = [
  {
    value: "system",
    label: "Igual ao computador",
    preview: (
      <>
        <ScreenPreview theme="dark" />
        <ScreenPreview
          theme="light"
          className="[clip-path:inset(0_0_0_50%)]"
        />
      </>
    ),
  },
  { value: "light", label: "Claro", preview: <ScreenPreview theme="light" /> },
  { value: "dark", label: "Escuro", preview: <ScreenPreview theme="dark" /> },
] as const;

const VIEW_OPTIONS = [
  { value: "list", label: "Lista" },
  { value: "kanban", label: "Kanban" },
  { value: "cards", label: "Cartões" },
] as const;

const DENSITY_OPTIONS = [
  { value: "default", label: "Padrão", preview: <RowsPreview rows={5} /> },
  { value: "compact", label: "Compacta", preview: <RowsPreview rows={8} /> },
] as const;

/** Como a pessoa vê o Looma. Aparece na hora e só fica ao salvar (CFG-09). */
export function AppearanceForm() {
  const { me } = useSession();
  const saved = me.preferences;
  const save = useSavePreferences();
  const [draft, setDraft] = useState<Preferences>(saved);
  useThemePreview(draft.theme, saved.theme);

  const changed =
    draft.theme !== saved.theme ||
    draft.menuCollapsed !== saved.menuCollapsed ||
    draft.tasksView !== saved.tasksView ||
    draft.tableDensity !== saved.tableDensity;
  const change = (part: Partial<Preferences>) =>
    setDraft((current) => ({ ...current, ...part }));

  return (
    <>
      <SettingsRow label="Tema" description="Escolha as cores do sistema.">
        <PreviewOptions
          value={draft.theme}
          options={THEME_OPTIONS}
          onChange={(theme) => change({ theme })}
        />
      </SettingsRow>
      <SettingsRow
        label="Menu recolhido"
        description="Deixa o menu lateral só com os ícones."
      >
        <Switch
          aria-label="Menu recolhido"
          checked={draft.menuCollapsed}
          onChange={(menuCollapsed) => change({ menuCollapsed })}
        />
      </SettingsRow>
      <SettingsRow
        label="Visão das tarefas"
        description="Como a tela Tarefas abre para você."
      >
        <Select
          aria-label="Visão das tarefas"
          value={draft.tasksView}
          options={VIEW_OPTIONS}
          onChange={(tasksView) => change({ tasksView })}
        />
      </SettingsRow>
      <SettingsRow
        label="Tabelas"
        description="O espaço entre as linhas das listas."
      >
        <PreviewOptions
          value={draft.tableDensity}
          options={DENSITY_OPTIONS}
          onChange={(tableDensity) => change({ tableDensity })}
        />
      </SettingsRow>
      <SettingsActions error={save.error && errorMessage(save.error)}>
        <Button
          variant="outline"
          disabled={!changed || save.isPending}
          onClick={() => setDraft(saved)}
        >
          Cancelar
        </Button>
        <Button
          disabled={!changed || save.isPending}
          onClick={() =>
            save.mutate(draft, { onSuccess: () => toast("Aparência salva.") })
          }
        >
          Salvar alterações
        </Button>
      </SettingsActions>
    </>
  );
}
