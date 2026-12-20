import Link from "next/link";
import { isPast, formatDate } from "@/lib/dates";
import type { ClassView, SponsorBadge, TeacherView } from "@/lib/db";
import type { Locale } from "@/lib/i18n";
import type { Dict } from "@/lib/i18n/en";
import type { ApplicationStatus, SponsorshipStatus, Subject } from "@/lib/types";

type I18n = { t: Dict; locale: Locale };

/** Sets the subject's enamel colour (--c) for every cell and wash inside. */
export const enamel = (subject: Subject) =>
  ({ "--c": `var(--color-${subject})` }) as React.CSSProperties;

/** The subject's enamel cell and name, coloured. Put it inside an element styled with `enamel`. */
export function SubjectMark({ subject, t, children }: { subject: Subject; t: Dict; children?: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-sm font-semibold text-(--c)">
      <span aria-hidden className="cell cell-fired" />
      <span>{t.subjects[subject]}{children}</span>
    </p>
  );
}

/** The "Sponsored by" line with company names. Renders nothing without sponsors. */
export function Sponsors({ sponsors, t }: { sponsors: SponsorBadge[]; t: Dict }) {
  if (sponsors.length === 0) return null;
  return (
    <p className="text-xs text-muted">
      {t.cls.sponsoredBy}{" "}
      <span className="font-semibold text-ink">{sponsors.map(({ name }) => name).join(", ")}</span>
    </p>
  );
}

const SEATS_PER_ROW = 12;

/** Columns for the seat strip: one row up to 12, then equal rows (20 places: 2 × 10). */
const seatColumns = (capacity: number) => Math.ceil(capacity / Math.ceil(capacity / SEATS_PER_ROW));

/**
 * One enamel cell per place, set like cloisonné: cells share their gold walls.
 * Fired cells are active students.
 */
export function Seats({ active, capacity, t }: { active: number; capacity: number; t: Dict }) {
  return (
    <div>
      <div
        aria-hidden
        style={{ gridTemplateColumns: `repeat(${seatColumns(capacity)}, 1.125rem)` }}
        className="mb-1.5 grid w-fit overflow-hidden rounded-[4px] border-t-[1.5px] border-l-[1.5px] border-gold-deep"
      >
        {Array.from({ length: capacity }, (_, i) => (
          <span
            key={i}
            className={`h-4.5 border-r-[1.5px] border-b-[1.5px] border-gold-deep ${i < active ? "cell-fired" : "bg-white"}`}
          />
        ))}
      </div>
      <p className="text-sm text-muted tabular-nums">{t.cls.seats(active, capacity)}</p>
    </div>
  );
}

const STATUS_STYLES = {
  pending: "bg-wait-soft text-wait",
  approved: "bg-done-soft text-done",
  accepted: "bg-done-soft text-done",
  rejected: "bg-danger-soft text-danger",
  declined: "bg-danger-soft text-danger",
  removed: "bg-tint text-muted",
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
    <article
      style={enamel(teacher.subject)}
      className="card relative flex flex-col gap-4 transition-[border-color,box-shadow] hover:border-gold hover:shadow-[0_6px_18px_-8px_rgb(20_28_58/0.25)]"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <SubjectMark subject={teacher.subject} t={t}>
            <span className="font-normal text-muted"> · {t.cls.grade(cls.grade)}</span>
          </SubjectMark>
          {(isEnded || isFull) && (
            <span className="rounded border border-line px-2 py-0.5 text-xs font-semibold text-muted">
              {isEnded ? t.cls.ended : t.cls.full}
            </span>
          )}
        </div>
        <h3 className="mt-2 font-serif text-xl leading-snug font-bold">
          <Link href={href ?? `/classes/${cls.id}`} className="after:absolute after:inset-0 after:rounded-lg">
            {cls.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-sm">{teacher.name}</p>
      </div>
      <Seats active={active} capacity={cls.capacity} t={t} />
      <div className="border-t border-line pt-3 text-sm">
        <p className="font-semibold tabular-nums">
          {next ? `${t.cls.next}: ${formatDate(next.date, locale)}, ${next.time}` : t.cls.noUpcoming}
        </p>
        <p className="text-muted">
          {t.cls.minutes(cls.durationMinutes)}, {t.modes[cls.mode]}, {priceLabel(cls.price, t)}
        </p>
      </div>
      <div className="mt-auto"><Sponsors sponsors={sponsors} t={t} /></div>
    </article>
  );
}

export function TeacherCard({ view, t }: { view: TeacherView; t: Dict }) {
  const { teacher, sponsors, classCount } = view;
  return (
    <article
      style={enamel(teacher.subject)}
      className="card relative flex flex-col gap-3 transition-[border-color,box-shadow] hover:border-gold hover:shadow-[0_6px_18px_-8px_rgb(20_28_58/0.25)]"
    >
      <div>
        <SubjectMark subject={teacher.subject} t={t}>
          <span className="font-normal text-muted"> · {teacher.city}</span>
        </SubjectMark>
        <h3 className="mt-2 font-serif text-xl font-bold">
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
    <section className="mt-12">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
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
