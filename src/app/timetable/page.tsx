import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { addDays, compareLessons, formatDate, isValidDate, startOfWeek, today } from "@/lib/dates";
import { listApplicationsForStudent, listClasses } from "@/lib/db";
import { getI18n } from "@/lib/i18n";
import { enamel } from "@/components/ui";

export default async function TimetablePage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  if (user.role === "business") redirect("/dashboard");
  const { t, locale } = await getI18n();

  const views =
    user.role === "teacher"
      ? await listClasses({ teacherId: user.id })
      : (await listApplicationsForStudent(user.id))
          .filter(({ application }) => application.status === "approved")
          .map(({ view }) => view);

  const { week } = await searchParams;
  const now = today();
  const monday = startOfWeek(typeof week === "string" && isValidDate(week) ? week : now);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const lessons = views
    .flatMap((view) => view.cls.lessons.map((lesson) => ({ ...lesson, view })))
    .filter((lesson) => lesson.date >= days[0] && lesson.date <= days[6])
    .sort(compareLessons);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>{t.nav.timetable}</h1>
          <p className="mt-1 text-muted">
            {[days[0], days[6]].map((day) => formatDate(day, locale, "long")).join(" – ")}
          </p>
        </div>
        <nav aria-label={t.nav.timetable} className="flex flex-wrap gap-2">
          <Link className="btn btn-quiet" href={`/timetable?week=${addDays(monday, -7)}`}>{t.timetable.previous}</Link>
          <Link className="btn btn-quiet" href="/timetable">{t.timetable.today}</Link>
          <Link className="btn btn-quiet" href={`/timetable?week=${addDays(monday, 7)}`}>{t.timetable.next}</Link>
        </nav>
      </div>
      {lessons.length === 0 && <p className="empty mb-4">{t.timetable.empty}</p>}
      <ol className="grid overflow-hidden rounded-lg border border-line bg-white max-lg:divide-y lg:grid-cols-7 lg:divide-x divide-line">
        {days.map((day) => (
          <li key={day} className="p-3 lg:min-h-64">
            <h2 className={`mb-3 font-sans text-sm ${day === now ? "text-brand underline decoration-gold decoration-2 underline-offset-4" : "text-muted"}`}>
              {formatDate(day, locale)}
            </h2>
            <ul className="grid gap-2">
              {lessons.filter((lesson) => lesson.date === day).map(({ time, view }) => (
                <li key={view.cls.id + time} style={enamel(view.teacher.subject)}>
                  <Link
                    href={user.role === "teacher" ? `/dashboard/classes/${view.cls.id}` : `/classes/${view.cls.id}`}
                    className="wash block rounded-md border border-(--c)/25 p-2.5 text-sm transition-colors"
                  >
                    <span className="flex items-center gap-1.5 font-bold tabular-nums">
                      <span aria-hidden className="cell cell-fired size-3" />
                      {time}
                    </span>
                    <span className="block font-semibold wrap-anywhere">{view.cls.title}</span>
                    <span className="mt-1 block text-xs text-muted">
                      {t.cls.minutes(view.cls.durationMinutes)},{" "}
                      {user.role === "teacher" ? t.timetable.students(view.active) : view.teacher.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </>
  );
}
