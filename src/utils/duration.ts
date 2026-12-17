/** Tempo corrido em texto curto: 45 min, 3h 15min ou 1d 8h. */
export function formatDuration(seconds: number): string {
  const minutes = Math.floor(Math.max(0, seconds) / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (hours < 1) return `${minutes} min`;
  if (days < 1) return join(`${hours}h`, minutes % 60, "min");
  return join(`${days}d`, hours % 24, "h");
}

function join(main: string, rest: number, unit: string) {
  return rest ? `${main} ${rest}${unit}` : main;
}

/** Só em horas, com uma casa: 3,5h. Usado nos gráficos. */
export const formatHours = (seconds: number) =>
  `${(seconds / 3600).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}h`;

interface Timed {
  timeSpentSeconds: number | null;
  startedAt: string | null;
}

/** Tempo guardado mais o que está contando agora. `null` se a pessoa não pode ver. */
export function elapsedSeconds(task: Timed, now: number): number | null {
  if (task.timeSpentSeconds === null && task.startedAt === null) return null;
  const running = task.startedAt
    ? Math.max(0, now - Date.parse(task.startedAt)) / 1000
    : 0;
  return (task.timeSpentSeconds ?? 0) + running;
}
