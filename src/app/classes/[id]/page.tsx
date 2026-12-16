import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { applyToClass } from "@/app/actions/classes";
import { ActionForm } from "@/components/action-form";
import { Field, GradeSelect } from "@/components/fields";
import { priceLabel, Seats, Sponsors } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, isPast } from "@/lib/dates";
import { getApplication, getClass, type ClassView } from "@/lib/db";
import { getI18n } from "@/lib/i18n";
import type { Dict } from "@/lib/i18n/en";

type Props = { params: Promise<{ id: string }> };

const LESSONS_SHOWN = 6;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getClass((await params).id))?.cls.title };
}

/** What the visitor can do here depends on who they are and the state of the class. */
async function ApplyPanel({ view, t }: { view: ClassView; t: Dict }) {
  const { cls, isFull, isEnded } = view;
  const user = await getCurrentUser();
  const note = (text: string) => <p className="text-sm text-muted">{text}</p>;

  if (user?.role === "teacher" && user.id === cls.teacherId) {
    return (
      <>
        {note(t.apply.yourClass)}
        <Link href={`/dashboard/classes/${cls.id}`} className="btn mt-4 w-full">{t.dash.students}</Link>
      </>
    );
  }
  const application = user?.role === "student" ? await getApplication(user.id, cls.id) : null;
  if (application?.status === "approved") {
    return (
      <>
        {note(t.apply.approved)}
        <Link href={`/messages/${cls.teacherId}`} className="btn mt-4 w-full">{t.apply.openChat}</Link>
      </>
    );
  }
  if (application?.status === "pending") return note(t.apply.pending);
  if (isEnded) return note(t.apply.ended);
  if (isFull) return note(t.apply.full);
  if (!user) {
    return (
      <Link href={`/login?next=/classes/${cls.id}`} className="btn w-full">{t.apply.login}</Link>
    );
  }
  if (user.role !== "student") return note(t.apply.onlyStudents);
  return (
    <>
      {application?.status === "rejected" && <div className="mb-4">{note(t.apply.rejected)}</div>}
      <ActionForm action={applyToClass} submitLabel={t.apply.submit} pendingLabel={t.form.saving}>
        <input type="hidden" name="classId" value={cls.id} />
        <Field label={t.apply.message} hint={t.apply.messageHint}>
          <textarea name="message" rows={4} className="input" />
        </Field>
        <Field label={t.apply.grade}><GradeSelect defaultValue={user.grade} /></Field>
        <Field label={t.apply.phone} hint={t.apply.phoneHint}>
          <input name="phone" type="tel" className="input" autoComplete="tel" defaultValue={user.phone} />
        </Field>
      </ActionForm>
    </>
  );
}

export default async function ClassPage({ params }: Props) {
  const view = await getClass((await params).id);
  if (!view) notFound();
  const { t, locale } = await getI18n();
  const { cls, teacher, sponsors, active } = view;
  const upcoming = cls.lessons.filter((lesson) => !isPast(lesson));
  const facts = [
    [t.cls.lessonLength, t.cls.minutes(cls.durationMinutes)],
    [t.cls.price, priceLabel(cls.price, t)],
    [t.cls.place, cls.location ? `${t.modes[cls.mode]}: ${cls.location}` : t.modes[cls.mode]],
  ];

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
      <div>
        <p className="text-sm text-muted">{t.subjects[teacher.subject]}, {t.cls.grade(cls.grade)}</p>
        <h1 className="mt-1">{cls.title}</h1>
        <p className="mt-2">
          {t.cls.taughtBy}: <Link href={`/teachers/${teacher.id}`} className="link">{teacher.name}</Link>
        </p>
        <div className="mt-3"><Sponsors sponsors={sponsors} t={t} /></div>

        <div className="mt-8 rounded-lg bg-brand-soft p-5">
          <h2 className="text-sm text-brand-dark">{t.cls.goal}</h2>
          <p className="mt-1 text-xl font-bold text-balance">{cls.goal}</p>
        </div>

        <h2 className="mt-8">{t.cls.about}</h2>
        <p className="mt-2 max-w-prose whitespace-pre-line">{cls.description}</p>

        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <section>
            <h2>{t.cls.topics}</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-brand">
              {cls.topics.map((topic, i) => <li key={i}>{topic}</li>)}
            </ul>
          </section>
          <section>
            <h2>{t.cls.upcoming}</h2>
            {upcoming.length === 0 && <p className="mt-2 text-muted">{t.cls.noUpcoming}</p>}
            <ul className="mt-2 space-y-1.5 tabular-nums">
              {upcoming.slice(0, LESSONS_SHOWN).map((lesson) => (
                <li key={lesson.date + lesson.time}>{formatDate(lesson.date, locale)}, {lesson.time}</li>
              ))}
            </ul>
            {upcoming.length > LESSONS_SHOWN && (
              <p className="mt-2 text-sm text-muted">{t.cls.moreLessons(upcoming.length - LESSONS_SHOWN)}</p>
            )}
          </section>
        </div>
      </div>

      <aside className="card lg:sticky lg:top-6">
        <Seats active={active} capacity={cls.capacity} t={t} />
        <dl className="my-5 space-y-2 border-y border-line py-4 text-sm">
          {facts.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted">{label}</dt>
              <dd className="text-right font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <h2 className="mb-3">{t.apply.title}</h2>
        <ApplyPanel view={view} t={t} />
      </aside>
    </div>
  );
}
