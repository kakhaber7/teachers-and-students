import Link from "next/link";
import { isPast, formatDate } from "@/lib/dates";
import type { ClassView, SponsorBadge, TeacherView } from "@/lib/db";
import type { Locale } from "@/lib/i18n";
import type { Dict } from "@/lib/i18n/en";
import type { ApplicationStatus, SponsorshipStatus } from "@/lib/types";

type I18n = { t: Dict; locale: Locale };

const BADGE_COLORS = ["#1f4e79", "#7a3b5d", "#8a4b14", "#3f5a2a", "#4a4580"];

const initials = (name: string) =>
  name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

/** Small company icons with the "Sponsored by" line. Renders nothing without sponsors. */
export function Sponsors({ sponsors, t }: { sponsors: SponsorBadge[]; t: Dict }) {
  if (sponsors.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
      <span>{t.cls.sponsoredBy}</span>
      {sponsors.map(({ id, name }) => {
        const color = BADGE_COLORS[[...id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % BADGE_COLORS.length];
        return (
          <span key={id} className="flex items-center gap-1.5 font-semibold text-ink">
            <span
              aria-hidden
              className="grid size-5 place-items-center rounded text-[9px] font-bold text-white"
              style={{ backgroundColor: color }}
            >
              {initials(name)}
            </span>
            {name}
          </span>
        );
      })}
    </div>
  );
}

/** One square per place in the class; filled squares are active students. */
export function Seats({ active, capacity, t }: { active: number; capacity: number; t: Dict }) {
  return (
    <div>
      <div aria-hidden className="mb-1.5 flex flex-wrap gap-1">
        {Array.from({ length: capacity }, (_, i) => (
          <span
            key={i}
            className={`size-3 rounded-[3px] border ${i < active ? "border-brand bg-brand" : "border-[#8fa0ac] bg-white"}`}
          />
        ))}
      </div>
      <p className="text-sm text-muted tabular-nums">{t.cls.seats(active, capacity)}</p>
    </div>
  );
}

const STATUS_STYLES = {
  pending: "bg-wait-soft text-wait",
  approved: "bg-brand-soft text-brand-dark",
  accepted: "bg-brand-soft text-brand-dark",
  rejected: "bg-danger-soft text-danger",
  declined: "bg-danger-soft text-danger",
  removed: "bg-page text-muted",
};

export function Status({ status, t }: { status: ApplicationStatus | SponsorshipStatus; t: Dict }) {
  return (
    <span className={`rounded px-2 py-1 text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[status]}`}>
      {t.status[status]}
    </span>
  );
}

export const priceLabel = (price: number | null, t: Dict) =>
  price === null ? t.cls.free : t.cls.perMonth(price);

export function ClassCard({ view, t, locale, href }: I18n & { view: ClassView; href?: string }) {
  const { cls, teacher, sponsors, active, isFull, isEnded } = view;
  const next = cls.lessons.find((lesson) => !isPast(lesson));
  return (
    <article className="card relative flex flex-col gap-4 transition-colors hover:border-brand">
      <div>
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm text-muted">{t.subjects[teacher.subject]}, {t.cls.grade(cls.grade)}</p>
          {(isEnded || isFull) && (
            <span className="rounded bg-page px-2 py-0.5 text-xs font-semibold text-muted">
              {isEnded ? t.cls.ended : t.cls.full}
            </span>
          )}
        </div>
        <h3 className="mt-1 text-lg leading-snug font-bold">
          <Link href={href ?? `/classes/${cls.id}`} className="after:absolute after:inset-0 after:rounded-lg">
            {cls.title}
          </Link>
        </h3>
        <p className="mt-1 text-sm">{teacher.name}</p>
      </div>
      <Seats active={active} capacity={cls.capacity} t={t} />
      <p className="mt-auto text-sm text-muted">
        {next ? `${t.cls.next}: ${formatDate(next.date, locale)}, ${next.time}` : t.cls.noUpcoming}
        <br />
        {t.cls.minutes(cls.durationMinutes)}, {t.modes[cls.mode]}, {priceLabel(cls.price, t)}
      </p>
      <Sponsors sponsors={sponsors} t={t} />
    </article>
  );
}

export function TeacherCard({ view, t }: { view: TeacherView; t: Dict }) {
  const { teacher, sponsors, classCount } = view;
  return (
    <article className="card relative flex flex-col gap-3 transition-colors hover:border-brand">
      <div>
        <p className="text-sm text-muted">{t.subjects[teacher.subject]}, {teacher.city}</p>
        <h3 className="mt-1 text-lg font-bold">
          <Link href={`/teachers/${teacher.id}`} className="after:absolute after:inset-0 after:rounded-lg">
            {teacher.name}
          </Link>
        </h3>
      </div>
      <p className="line-clamp-3 text-sm">{teacher.bio}</p>
      <p className="mt-auto text-sm text-muted">
        {t.teacher.experience(teacher.experienceYears)}, {t.teacher.classCount(classCount)}
      </p>
      <Sponsors sponsors={sponsors} t={t} />
    </article>
  );
}

export function Section({ title, action, children }: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export const CardGrid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
);
