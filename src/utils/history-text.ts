import type { HistoryEvent } from "@/types/api";

/** Frase de cada acontecimento do histórico da tarefa. */
export function historyText({ kind, by, from, to, note }: HistoryEvent): string {
  const change = from ? `de ${from} para ${to}` : `para ${to}`;
  switch (kind) {
    case "created":
      return `Criada por ${by.name}`;
    case "edited":
      return `${by.name} editou`;
    case "approved":
      return `${by.name} aprovou`;
    case "rejected":
      return note ? `${by.name} recusou: ${note}` : `${by.name} recusou`;
    case "resubmitted":
      return `${by.name} reenviou para aprovação`;
    case "status_changed":
      return `${by.name} mudou o status ${change}`;
    case "transferred":
      return `${by.name} transferiu ${change}`;
    case "points_changed":
      return `${by.name} mudou o SP ${change}`;
    case "time_changed":
      return `${by.name} mudou o tempo ${change}`;
    case "pull_requests_changed":
      return `${by.name} mudou os links das PRs`;
  }
}
