const LONG_DAY = new Intl.DateTimeFormat(undefined, {weekday: 'long', month: 'long', day: 'numeric'});
const WEEKDAY = new Intl.DateTimeFormat(undefined, {weekday: 'narrow'});

export const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const dayKey = (d: Date) => midnight(d).getTime();
export const sameDay = (a: Date, b: Date) => dayKey(a) === dayKey(b);
export const weekOf = (d: Date) => addDays(midnight(d), -d.getDay());
export const isFuture = (d: Date) => d.getTime() > Date.now();
export const monthOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
export const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);
export const daysInMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
export const longDay = (d: Date) => LONG_DAY.format(d);
export const weekday = (d: Date) => WEEKDAY.format(d);

const pad = (n: number) => String(n).padStart(2, '0');

/** Local time as `YYYY-MM-DDTHH:mm`, the value format of `<input type="datetime-local">`. */
export const toLocalInput = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** `day` at the hour and minute of `clock`, or now if that would be in the future. */
export function onDay(day: Date, clock = new Date()) {
  const d = new Date(day.getFullYear(), day.getMonth(), day.getDate(), clock.getHours(), clock.getMinutes());
  return isFuture(d) ? new Date() : d;
}

export function ago(when: string | Date | null | undefined) {
  if (!when) return 'never';
  const s = Math.round((Date.now() - new Date(when).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
