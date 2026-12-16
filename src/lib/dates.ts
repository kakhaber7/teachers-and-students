import type { Lesson } from "@/lib/types";

/** Lessons are stored in Georgian local time (UTC+4, no daylight saving). */
const TIME_ZONE = "Asia/Tbilisi";
const DAY_MS = 86_400_000;

const toUtc = (date: string) => new Date(`${date}T00:00:00Z`);

export const today = () => localDate(new Date().toISOString());

/** The Georgian calendar date of a moment in time. */
export const localDate = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date(iso));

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
const GEORGIAN_WEEKDAYS = [
  "კვირა", "ორშაბათი", "სამშაბათი", "ოთხშაბათი", "ხუთშაბათი", "პარასკევი", "შაბათი",
];
const GEORGIAN_MONTHS = [
  "იანვარი", "თებერვალი", "მარტი", "აპრილი", "მაისი", "ივნისი",
  "ივლისი", "აგვისტო", "სექტემბერი", "ოქტომბერი", "ნოემბერი", "დეკემბერი",
];

type DateStyle = "short" | "long" | "weekday";

const ENGLISH_OPTIONS: Record<DateStyle, Intl.DateTimeFormatOptions> = {
  short: { weekday: "short", day: "numeric", month: "short" },
  long: { day: "numeric", month: "long", year: "numeric" },
  weekday: { weekday: "long" },
};

/** short: "Mon 7 Dec", long: "7 December 2026", weekday: "Monday" */
export function formatDate(date: string, locale: string, style: DateStyle = "short") {
  const value = toUtc(date);
  if (locale === "ka") {
    if (style === "weekday") return GEORGIAN_WEEKDAYS[value.getUTCDay()];
    const day = value.getUTCDate();
    const month = GEORGIAN_MONTHS[value.getUTCMonth()];
    return style === "short"
      ? `${GEORGIAN_DAYS[value.getUTCDay()]}, ${day} ${month.slice(0, 3)}`
      : `${day} ${month}, ${value.getUTCFullYear()}`;
  }
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    ...ENGLISH_OPTIONS[style],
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
