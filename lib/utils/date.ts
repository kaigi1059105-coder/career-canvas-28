const dateFormatter = new Intl.DateTimeFormat("ja-JP", {
  month: "numeric",
  day: "numeric",
  weekday: "short",
});

export function formatDateJa(value: string | null | undefined) {
  if (!value) return "未設定";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "未設定";
  return dateFormatter.format(date);
}

export function toDateInputValue(value: string | null | undefined) {
  if (!value) return "";
  return value.slice(0, 10);
}

export function startOfDay(value = new Date()) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function endOfDay(value = new Date()) {
  const date = new Date(value);
  date.setHours(23, 59, 59, 999);
  return date;
}

export function addDays(value: Date, days: number) {
  const date = new Date(value);
  date.setDate(date.getDate() + days);
  return date;
}

export function isSameDay(value: string | null | undefined, baseDate = new Date()) {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return startOfDay(date).getTime() === startOfDay(baseDate).getTime();
}

export function isBeforeToday(value: string | null | undefined, baseDate = new Date()) {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return startOfDay(date).getTime() < startOfDay(baseDate).getTime();
}

export function isOnOrBefore(value: string | null | undefined, targetDate: Date) {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return startOfDay(date).getTime() <= startOfDay(targetDate).getTime();
}

export function getDaysUntil(value: string | null | undefined, baseDate = new Date()) {
  if (!value) return null;
  const target = new Date(value);
  if (Number.isNaN(target.getTime())) return null;
  const base = startOfDay(baseDate);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - base.getTime()) / 86_400_000);
}

export function getDaysSince(value: string | null | undefined, baseDate = new Date()) {
  const daysUntil = getDaysUntil(value, baseDate);
  return daysUntil === null ? null : daysUntil * -1;
}

export function isWithinDays(value: string | null | undefined, days: number, baseDate = new Date()) {
  const daysUntil = getDaysUntil(value, baseDate);
  return daysUntil !== null && daysUntil >= 0 && daysUntil <= days;
}

export function isDateTimeInRange(value: string | null | undefined, start: Date, end: Date) {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return date >= start && date <= end;
}
