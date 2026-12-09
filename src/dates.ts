// Dates are passed around as 'YYYYMMDD' keys in device local time,
// matching the photo file names in dayphoto/.

export const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function toKey(date: Date): string {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}

export function fromKey(key: string): Date {
  return new Date(
    Number(key.slice(0, 4)),
    Number(key.slice(4, 6)) - 1,
    Number(key.slice(6, 8))
  );
}

// The calendar's first and last days: the client's 2027 calendar, after a
// 15-day countdown from 2026-12-17. Nothing outside them is shown or reachable.
export const FIRST_DAY = '20261217';
export const LAST_DAY = '20271231';

// The year overview shows 2027 only: the countdown days of 2026 are in the
// month and day views.
export const OVERVIEW_YEAR = 2027;

export function realTodayKey(): string {
  return toKey(new Date());
}

// The nearest calendar day: the date itself, or FIRST_DAY / LAST_DAY for one
// before / after the calendar. Keys are 'YYYYMMDD', so string comparison is date order.
export function clampToCalendar(key: string): string {
  if (key < FIRST_DAY) return FIRST_DAY;
  return key > LAST_DAY ? LAST_DAY : key;
}

// The date the app treats as today: the real one, kept inside the calendar, so
// before the countdown the app (and its widgets) behaves as if it were
// 2026-12-17 and after 2027 as if it were 2027-12-31.
export function effectiveTodayKey(): string {
  return clampToCalendar(realTodayKey());
}

export function addDays(key: string, days: number): string {
  const date = fromKey(key);
  date.setDate(date.getDate() + days);
  return toKey(date);
}

// e.g. 14:28
export function formatTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// e.g. 11/5（四）
export function formatShort(key: string): string {
  const d = fromKey(key);
  return `${d.getMonth() + 1}/${d.getDate()}（${WEEKDAYS[d.getDay()]}）`;
}
