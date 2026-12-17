import type {
  Color,
  HistoryEvent,
  Level,
  AppNotification,
  Points,
  Preferences,
  Priority,
  StatusFunction,
  StreakSettings,
  TaskType,
  VersionChanges,
} from "@/types/api";
import type { Day } from "@/utils/dates";

import { createSeed } from "./example-seed.mock";

export interface DbPerson {
  id: string;
  name: string;
  email: string;
  whatsapp: string | null;
  avatarUrl: string | null;
  /** Marca da senha, nunca o texto digitado. `null` para quem só usa o Google. */
  passwordMark: string | null;
  usesGoogle: boolean;
  registeredAt: string;
  /** `null` para quem está sem time. */
  level: Level | null;
  /** Já esteve no time alguma vez (ACE-19). */
  wasMember: boolean;
  preferences: Preferences;
}

export interface DbInvitation {
  id: string;
  personId: string;
  invitedAt: string;
  invitedById: string;
}

export interface DbClient {
  id: string;
  name: string;
  archived: boolean;
}

export interface DbProject {
  id: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  /** `null` em projeto pessoal. */
  clientId: string | null;
  /** Só em projeto pessoal. */
  ownerId: string | null;
  archived: boolean;
  versions: {
    number: number;
    changes: VersionChanges | null;
    releasedAt: string | null;
  }[];
}

export interface DbStatus {
  id: string;
  name: string;
  color: Color;
  function: StatusFunction;
  fixed: boolean;
}

export interface DbHistoryEvent extends Omit<HistoryEvent, "by"> {
  byId: string;
}

export interface DbTask {
  number: number;
  name: string;
  layer: string | null;
  type: TaskType;
  priority: Priority;
  points: Points | null;
  projectId: string;
  version: number;
  assigneeId: string;
  creatorId: string;
  statusId: string;
  createdAt: string;
  completedAt: string | null;
  spentSeconds: number;
  startedAt: string | null;
  description: string;
  rejectionReason: string | null;
  /** Gravado na primeira cópia (BRA-08). */
  branchName: string | null;
  pullRequestUrls: string[];
  previousTimes: { personId: string; seconds: number }[];
  history: DbHistoryEvent[];
}

export interface DbNotification {
  id: string;
  /** Quem recebe o aviso. */
  toId: string;
  kind: AppNotification["kind"];
  message: string;
  taskNumber: number | null;
  personId: string | null;
  createdAt: string;
  seen: boolean;
}

export interface DbDayOff {
  id: string;
  personId: string | null;
  reason: string;
  from: Day;
  to: Day;
}

export interface ExampleDb {
  version: number;
  sessionId: string | null;
  people: DbPerson[];
  invitations: DbInvitation[];
  clients: DbClient[];
  projects: DbProject[];
  layers: string[];
  statuses: DbStatus[];
  tasks: DbTask[];
  nextNumber: number;
  notifications: DbNotification[];
  streak: StreakSettings;
  daysOff: DbDayOff[];
  files: Record<string, string>;
}

const STORAGE_KEY = "looma-exemplo";
/** Aumente ao mudar o formato: os dados guardados são descartados. */
export const DB_VERSION = 2;

let current: ExampleDb | null = null;

const storage = () =>
  typeof localStorage === "undefined" ? null : localStorage;

function read(): ExampleDb | null {
  try {
    const saved = storage()?.getItem(STORAGE_KEY);
    const parsed = saved ? (JSON.parse(saved) as ExampleDb) : null;
    return parsed?.version === DB_VERSION ? parsed : null;
  } catch {
    return null;
  }
}

export function getDb(): ExampleDb {
  current ??= read() ?? createSeed(Date.now());
  return current;
}

export function saveDb() {
  try {
    storage()?.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Sem espaço, como depois de enviar imagens: vale só até recarregar.
  }
}

export function resetDb(now = Date.now()) {
  current = createSeed(now);
  saveDb();
}

if (typeof window !== "undefined") {
  // Outra aba mudou os dados.
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) current = null;
  });
}

export function newId(): string {
  // `crypto.randomUUID` não existe fora de HTTPS, como ao testar pelo celular.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));
  return [
    hex.slice(0, 4),
    hex.slice(4, 6),
    hex.slice(6, 8),
    hex.slice(8, 10),
    hex.slice(10),
  ]
    .map((part) => part.join(""))
    .join("-");
}
