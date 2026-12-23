import Link from "next/link";
import { ClassCard, enamel, priceLabel, SubjectMark } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, isPast } from "@/lib/dates";
import { listClasses } from "@/lib/db";
import { getI18n } from "@/lib/i18n";
import { SUBJECTS } from "@/lib/types";

/** The table is a first look; every class is listed under its subject below it. */
const TABLE_ROWS = 5;

export default async function HomePage() {
  const [{ t, locale }, user, all] = await Promise.all([
    getI18n(), getCurrentUser(), listClasses(),
  ]);
  const current = all.filter((view) => !view.isEnded);
  const open = current.filter((view) => !view.isFull).slice(0, TABLE_ROWS);
  const audiences = [
    [t.home.studentTitle, t.home.studentText],
    [t.home.teacherTitle, t.home.teacherText],
    [t.home.businessTitle, t.home.businessText],
  ];
  const th = "px-4 py-3 text-left text-xs font-semibold whitespace-nowrap text-muted";
  return (
    <>
      <section className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div>
          <h1 className="max-w-xl text-3xl sm:text-4xl">{t.home.title}</h1>
          <p className="mt-4 max-w-xl font-serif text-lg leading-relaxed text-brand">{t.home.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/classes" className="btn min-h-11 px-5">{t.home.findClass}</Link>
            {!user && <Link href="/signup?role=teacher" className="btn btn-quiet min-h-11 px-5">{t.home.teach}</Link>}
          </div>
        </div>
        <dl className="grid content-start gap-4 border-gold lg:border-l lg:pl-10">
          {audiences.map(([title, text]) => (
            <div key={title}>
              <dt className="font-serif text-lg font-bold">{title}</dt>
              <dd className="mt-0.5 text-sm text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <nav aria-label={t.filters.subject} className="mt-8">
        <ul className="flex flex-wrap gap-2">
          {SUBJECTS.map((subject) => (
            <li key={subject} style={enamel(subject)}>
              <Link
                href={`#${subject}`}
                className="flex min-h-10 items-center gap-2 rounded-full border border-line bg-white px-3.5 text-sm font-semibold transition-colors hover:border-(--c) hover:text-(--c)"
              >
                <span aria-hidden className="cell cell-fired" />
                {t.subjects[subject]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {open.length > 0 && (
      <section className="mt-10" aria-labelledby="open-classes">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="open-classes">{t.home.open}</h2>
          <Link href="/classes" className="link text-sm">{t.home.allClasses}</Link>
        </div>
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-tint">
              <tr>
                <th scope="col" className={th}>{t.home.tableClass}</th>
                <th scope="col" className={`${th} max-md:hidden`}>{t.cls.taughtBy}</th>
                <th scope="col" className={`${th} max-sm:hidden`}>{t.cls.next}</th>
                <th scope="col" className={`${th} max-lg:hidden`}>{t.cls.price}</th>
                <th scope="col" className={`${th} text-right`}>{t.home.tableFree}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {open.map(({ cls, teacher, active }) => {
                const next = cls.lessons.find((lesson) => !isPast(lesson));
                return (
                  <tr key={cls.id} style={enamel(teacher.subject)} className="hover:bg-page">
                    <td className="px-4 py-3">
                      <SubjectMark subject={teacher.subject} t={t}>
                        <span className="font-normal text-muted"> · {t.cls.grade(cls.grade)}</span>
                      </SubjectMark>
                      <Link href={`/classes/${cls.id}`} className="mt-0.5 block font-serif text-base font-bold hover:underline">
                        {cls.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 max-md:hidden">{teacher.name}</td>
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums max-sm:hidden">
                      {next ? `${formatDate(next.date, locale)}, ${next.time}` : t.cls.noUpcoming}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap max-lg:hidden">{priceLabel(cls.price, t)}</td>
                    <td className="px-4 py-3 text-right text-base font-bold tabular-nums">
                      {cls.capacity - active}
                      <span className="font-normal text-muted"> / {cls.capacity}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      )}

      <div className="mt-14 border-b border-line">
        {SUBJECTS.map((subject) => {
          const views = current.filter((view) => view.teacher.subject === subject);
          return (
            <section
              key={subject}
              id={subject}
              aria-labelledby={`${subject}-title`}
              style={enamel(subject)}
              className="grid gap-x-10 gap-y-5 border-t border-line py-8 sm:py-10 lg:grid-cols-[17rem_1fr]"
            >
              <div className="self-start lg:sticky lg:top-8">
                <h2 id={`${subject}-title`} className="flex items-center gap-3 text-2xl text-(--c) sm:text-3xl">
                  <span aria-hidden className="cell cell-fired size-5" />
                  {t.subjects[subject]}
                </h2>
                {views.length > 0 && (
                  <p className="mt-2 text-sm text-muted">{t.teacher.classCount(views.length)}</p>
                )}
              </div>
              {views.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {views.map((view) => <ClassCard key={view.cls.id} view={view} t={t} locale={locale} />)}
                </div>
              ) : (
                <p className="flex flex-wrap items-center gap-x-5 gap-y-2 text-muted">
                  {t.home.noGroups}
                  {!user && <Link href="/signup?role=teacher" className="link text-sm">{t.home.teachSubject}</Link>}
                </p>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
