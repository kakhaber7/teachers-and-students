import Link from "next/link";
import { CardGrid, ClassCard, enamel, Section } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listClasses } from "@/lib/db";
import { getI18n } from "@/lib/i18n";
import { SUBJECTS } from "@/lib/types";

export default async function HomePage() {
  const [{ t, locale }, user, open] = await Promise.all([
    getI18n(), getCurrentUser(), listClasses({ available: true }),
  ]);
  const audiences = [
    [t.home.studentTitle, t.home.studentText],
    [t.home.teacherTitle, t.home.teacherText],
    [t.home.businessTitle, t.home.businessText],
  ];
  return (
    <>
      <section className="py-4 sm:py-10">
        <h1 className="max-w-3xl text-4xl sm:text-6xl sm:leading-[1.08]">{t.home.title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted">{t.home.intro}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/classes" className="btn min-h-11 px-5">{t.home.findClass}</Link>
          {!user && <Link href="/signup?role=teacher" className="btn btn-quiet min-h-11 px-5">{t.home.teach}</Link>}
        </div>
        <nav aria-label={t.filters.subject} className="mt-10">
          <ul className="flex flex-wrap gap-2">
            {SUBJECTS.map((subject) => (
              <li key={subject} style={enamel(subject)}>
                <Link
                  href={`/classes?subject=${subject}`}
                  className="flex min-h-10 items-center gap-2 rounded-full border border-line bg-white px-3.5 text-sm font-semibold transition-colors hover:border-(--c) hover:text-(--c)"
                >
                  <span aria-hidden className="cell cell-fired" />
                  {t.subjects[subject]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
      <Section title={t.home.open} action={<Link href="/classes" className="link text-sm">{t.home.allClasses}</Link>}>
        <CardGrid>
          {open.slice(0, 6).map((view) => <ClassCard key={view.cls.id} view={view} t={t} locale={locale} />)}
        </CardGrid>
      </Section>
      <section className="mt-16 grid gap-8 border-t-[3px] border-double border-gold pt-10 sm:grid-cols-3">
        {audiences.map(([title, text]) => (
          <div key={title}>
            <h2>{title}</h2>
            <p className="mt-2 text-sm text-muted">{text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
