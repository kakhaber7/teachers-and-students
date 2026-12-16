import type { Lesson } from "@/lib/types";

/** Lessons are stored in Georgian local time (UTC+4, no daylight saving). */
const TIME_ZONE = "Asia/Tbilisi";
const DAY_MS = 86_400_000;

const toUtc = (date: string) => new Date(`${date}T00:00:00Z`);

export const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());

export const addDays = (date: string, days: number) =>
  new Date(toUtc(date).getTime() + days * DAY_MS).toISOString().slice(0, 10);

/** Monday of the week containing this date. */
export const startOfWeek = (date: string) => addDays(date, -((toUtc(date).getUTCDay() + 6) % 7));

export const isValidDate = (date: string) =>
  /^20\d{2}-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(toUtc(date).getTime()) &&
  addDays(date, 0) === date;

export const isPast = (lesson: Lesson) =>
  new Date(`${lesson.date}T${lesson.time}:00+04:00`).getTime() < Date.now();

export const compareLessons = (a: Lesson, b: Lesson) =>
  `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`);

// Written out because some browsers have no Georgian date names and would show English.
const GEORGIAN_DAYS = ["კვი", "ორშ", "სამ", "ოთხ", "ხუთ", "პარ", "შაბ"];
const GEORGIAN_MONTHS = [
  "იანვარი", "თებერვალი", "მარტი", "აპრილი", "მაისი", "ივნისი",
  "ივლისი", "აგვისტო", "სექტემბერი", "ოქტომბერი", "ნოემბერი", "დეკემბერი",
];

/** short: "Mon 7 Dec", long: "7 December 2026" */
export function formatDate(date: string, locale: string, style: "short" | "long" = "short") {
  const value = toUtc(date);
  if (locale === "ka") {
    const day = value.getUTCDate();
    const month = GEORGIAN_MONTHS[value.getUTCMonth()];
    return style === "short"
      ? `${GEORGIAN_DAYS[value.getUTCDay()]}, ${day} ${month.slice(0, 3)}`
      : `${day} ${month}, ${value.getUTCFullYear()}`;
  }
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    ...(style === "short" ? { weekday: "short", month: "short" } : { month: "long", year: "numeric" }),
  }).format(value);
}

export function formatTimestamp(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}
