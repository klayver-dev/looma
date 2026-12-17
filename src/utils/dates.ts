/** Dia sem hora, como `2026-12-16`. O fechamento do dia segue São Paulo. */
export type Day = string;

const TIME_ZONE = "America/Sao_Paulo";
// O Brasil não tem horário de verão desde 2019.
const OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function toDay(date: Date | string | number): Day {
  return new Date(new Date(date).getTime() - OFFSET_MS)
    .toISOString()
    .slice(0, 10);
}

/** Primeiro instante do dia, em milissegundos. */
export function startOfDay(day: Day): number {
  return Date.parse(`${day}T00:00:00Z`) + OFFSET_MS;
}

export function addDays(day: Day, amount: number): Day {
  return new Date(Date.parse(`${day}T00:00:00Z`) + amount * DAY_MS)
    .toISOString()
    .slice(0, 10);
}

/** 0 é domingo e 6 é sábado. */
export function weekday(day: Day): number {
  return new Date(`${day}T00:00:00Z`).getUTCDay();
}

/** A semana vai de segunda a domingo. */
export function startOfWeek(day: Day): Day {
  return addDays(day, -((weekday(day) + 6) % 7));
}

export function startOfMonth(day: Day): Day {
  return `${day.slice(0, 7)}-01`;
}

export function addMonths(month: Day, amount: number): Day {
  const [year, index] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index - 1 + amount, 1))
    .toISOString()
    .slice(0, 10);
}

export function daysBetween(from: Day, to: Day): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIME_ZONE,
    ...options,
  });
  return (date: string | number) => formatter.format(new Date(date));
};

const shortDate = format({ day: "2-digit", month: "2-digit" });
const fullDate = format({ day: "2-digit", month: "2-digit", year: "numeric" });
const longDate = format({ weekday: "long", day: "numeric", month: "long" });
const shortMonth = format({ month: "short" });
const time = format({ hour: "numeric", minute: "2-digit" });

/** 16/12 */
export const formatDayMonth = (day: Day) => shortDate(startOfDay(day));
/** 16/12/2026 */
export const formatDay = (day: Day) => fullDate(startOfDay(day));
/** 16/12/2026, a partir de data com hora. */
export const formatDate = (iso: string) => fullDate(iso);
/** dez */
export const formatMonth = (day: Day) =>
  shortMonth(startOfDay(day)).replace(".", "");
/** 17h17 */
export const formatTime = (iso: string) => time(iso).replace(":", "h");

/** Hoje, Ontem ou Segunda-feira, 14 de dezembro. */
export function formatDayName(day: Day, today: Day): string {
  if (day === today) return "Hoje";
  if (day === addDays(today, -1)) return "Ontem";
  const text = longDate(startOfDay(day));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** hoje, ontem ou há 3 dias. */
export function formatDaysAgo(iso: string | null, today: Day): string {
  if (!iso) return "nenhuma vez";
  const days = daysBetween(toDay(iso), today);
  if (days < 1) return "hoje";
  return days === 1 ? "ontem" : `há ${days} dias`;
}
