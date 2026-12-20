import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { applyToClass } from "@/app/actions/classes";
import { ActionForm } from "@/components/action-form";
import { ApplyBar } from "@/components/apply-bar";
import { Field, GradeSelect } from "@/components/fields";
import { CheckIcon } from "@/components/icons";
import { enamel, priceLabel, Seats, Sponsors, SubjectMark } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, isPast, localDate } from "@/lib/dates";
import { getApplication, getClass, type ClassView } from "@/lib/db";
import { getI18n, type Locale } from "@/lib/i18n";
import type { Dict } from "@/lib/i18n/en";
import type { Application, Lesson, User } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

const LESSONS_SHOWN = 6;
const APPLY_ID = "apply";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getClass((await params).id))?.cls.title };
}

/** What the visitor can do here depends on who they are and the state of the class. */
function applyState(user: User | null, application: Application | null, view: ClassView) {
  if (user?.id === view.cls.teacherId) return "own";
  if (application?.status === "approved") return "approved";
  if (application?.status === "pending") return "pending";
  if (view.isEnded) return "ended";
  if (view.isFull) return "full";
  if (!user) return "visitor";
  return user.role === "student" ? "form" : "otherRole";
}

function ApplyPanel({ state, user, application, view, t, locale }: {
  state: ReturnType<typeof applyState>;
  user: User | null;
  application: Application | null;
  view: ClassView;
  t: Dict;
  locale: Locale;
}) {
  const { cls, teacher } = view;
  const note = (text: string) => <p className="text-sm text-muted">{text}</p>;

  switch (state) {
    case "own":
      return <Link href={`/dashboard/classes/${cls.id}`} className="btn w-full">{t.dash.students}</Link>;
    case "approved":
      return (
        <>
          {note(t.apply.approvedText)}
          <div className="mt-4 grid gap-2">
            <Link href={`/messages/${teacher.id}`} className="btn">{t.apply.openChat}</Link>
            <Link href="/timetable" className="btn btn-quiet">{t.apply.openTimetable}</Link>
          </div>
        </>
      );
    case "pending":
      return (
        <>
          <p className="text-sm">
            {t.apply.sentTo(teacher.name, formatDate(localDate(application!.createdAt), locale, "long"))}
          </p>
          <h3 className="mt-5 text-sm font-bold">{t.apply.nextTitle}</h3>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm marker:font-semibold marker:text-(--c)">
            <li>{t.apply.nextDecision}</li>
            <li>{t.apply.nextApproved}</li>
          </ol>
          <Link href="/dashboard" className="btn btn-quiet mt-5 w-full">{t.apply.seeApplications}</Link>
        </>
      );
    case "ended":
      return note(t.apply.ended);
    case "full":
      return note(t.apply.full);
    case "otherRole":
      return note(t.apply.onlyStudents);
    case "visitor":
      return <Link href={`/login?next=/classes/${cls.id}`} className="btn w-full">{t.apply.login}</Link>;
    case "form":
      return (
        <>
          {application?.status === "rejected" && <div className="mb-4">{note(t.apply.rejected)}</div>}
          <ActionForm
            action={applyToClass}
            submitLabel={t.apply.submit}
            pendingLabel={t.form.saving}
            focusAfter={APPLY_ID}
          >
            <input type="hidden" name="classId" value={cls.id} />
            <Field name="message" label={t.apply.message} hint={t.apply.messageHint}>
              <textarea name="message" rows={4} className="input" />
            </Field>
            <Field name="grade" label={t.apply.grade}>
              <GradeSelect defaultValue={user?.role === "student" ? user.grade : undefined} />
            </Field>
            <Field name="phone" label={t.apply.phone} hint={t.apply.phoneHint}>
              <input name="phone" type="tel" className="input" autoComplete="tel" defaultValue={user?.phone} />
            </Field>
          </ActionForm>
        </>
      );
  }
}

/** The weekly pattern and length of the course, then every date. */
function Timetable({ lessons, t, locale }: { lessons: Lesson[]; t: Dict; locale: Locale }) {
  const upcoming = lessons.filter((lesson) => !isPast(lesson));
  if (upcoming.length === 0) return <p className="mt-2 text-muted">{t.cls.noUpcoming}</p>;

  const pattern = [
    ...new Set(upcoming.map(({ date, time }) => `${formatDate(date, locale, "weekday")} ${time}`)),
  ];
  const last = formatDate(upcoming[upcoming.length - 1].date, locale, "long");
  const list = (items: Lesson[]) => (
    <ul className="mt-2 space-y-1.5 tabular-nums">
      {items.map((lesson) => (
        <li key={lesson.date + lesson.time}>{formatDate(lesson.date, locale)}, {lesson.time}</li>
      ))}
    </ul>
  );
  const rest = upcoming.slice(LESSONS_SHOWN);

  return (
    <>
      {/* With more slots than this there is no weekly pattern worth naming. */}
      {pattern.length <= 3 && <p className="mt-2 font-semibold">{pattern.join(", ")}</p>}
      <p className="mt-1 text-sm text-muted">
        {upcoming.length < lessons.length
          ? t.cls.lessonsLeft(upcoming.length, last)
          : t.cls.lessonsTotal(upcoming.length, formatDate(upcoming[0].date, locale, "long"), last)}
      </p>
      {list(upcoming.slice(0, LESSONS_SHOWN))}
      {rest.length > 0 && (
        <details className="mt-1.5">
          <summary className="link w-fit cursor-pointer py-1 text-sm">{t.cls.moreLessons(rest.length)}</summary>
          {list(rest)}
        </details>
      )}
    </>
  );
}

export default async function ClassPage({ params }: Props) {
  const view = await getClass((await params).id);
  if (!view) notFound();
  const [{ t, locale }, user] = await Promise.all([getI18n(), getCurrentUser()]);
  const { cls, teacher, sponsors, active } = view;
  const application = user?.role === "student" ? await getApplication(user.id, cls.id) : null;
  const state = applyState(user, application, view);
  const price = priceLabel(cls.price, t);
  const facts = [
    [t.cls.price, price],
    [t.cls.lessonLength, t.cls.minutes(cls.durationMinutes)],
    [t.cls.place, cls.location ? `${t.modes[cls.mode]}: ${cls.location}` : t.modes[cls.mode]],
  ];

  return (
    <div style={enamel(teacher.subject)} className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="min-w-0">
        <SubjectMark subject={teacher.subject} t={t}>
          <span className="font-normal text-muted"> · {t.cls.grade(cls.grade)}</span>
        </SubjectMark>
        <h1 className="mt-2">{cls.title}</h1>
        <p className="mt-2">
          {t.cls.taughtBy}: <Link href={`/teachers/${teacher.id}`} className="link">{teacher.name}</Link>
        </p>
        <div className="mt-3"><Sponsors sponsors={sponsors} t={t} /></div>

        {/* On large screens these facts are in the side panel. */}
        <div className="mt-6 border-y border-line py-4 lg:hidden">
          <dl className="mb-4 grid grid-cols-2 gap-4 text-sm">
            {facts.map(([label, value]) => (
              <div key={label} className="last:col-span-2">
                <dt className="text-muted">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <Seats active={active} capacity={cls.capacity} t={t} />
        </div>

        <div className="wash mt-8 rounded-lg border-[1.5px] border-gold-deep p-5">
          <h2>{t.cls.goal}</h2>
          <p className="mt-2 text-lg font-semibold text-balance">{cls.goal}</p>
        </div>

        <h2 className="mt-8">{t.cls.about}</h2>
        <p className="mt-2 max-w-prose whitespace-pre-line">{cls.description}</p>

        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <section>
            <h2>{t.cls.topics}</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-(--c)">
              {cls.topics.map((topic, i) => <li key={i}>{topic}</li>)}
            </ul>
          </section>
          <section>
            <h2>{t.nav.timetable}</h2>
            <Timetable lessons={cls.lessons} t={t} locale={locale} />
          </section>
        </div>
      </div>

      <aside id={APPLY_ID} tabIndex={-1} aria-labelledby="apply-heading" className="card lg:sticky lg:top-6">
        <div className="mb-5 border-b border-line pb-5 max-lg:hidden">
          <Seats active={active} capacity={cls.capacity} t={t} />
          <dl className="mt-5 space-y-2 text-sm">
            {facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <h2 id="apply-heading" className="mb-3 flex items-center gap-2">
          {(state === "pending" || state === "approved") && <span className="text-brand"><CheckIcon /></span>}
          {t.apply.headings[state]}
        </h2>
        <ApplyPanel state={state} user={user} application={application} view={view} t={t} locale={locale} />
      </aside>

      {(state === "form" || state === "visitor") && (
        <ApplyBar targetId={APPLY_ID} price={price} label={t.apply.short} />
      )}
    </div>
  );
}
