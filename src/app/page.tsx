import Link from "next/link";
import { CardGrid, ClassCard, Section } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listClasses } from "@/lib/db";
import { getI18n } from "@/lib/i18n";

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
      <section className="max-w-3xl py-6 sm:py-12">
        <h1 className="text-3xl sm:text-5xl sm:leading-tight">{t.home.title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted">{t.home.intro}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/classes" className="btn">{t.home.findClass}</Link>
          {!user && <Link href="/signup?role=teacher" className="btn btn-quiet">{t.home.teach}</Link>}
        </div>
      </section>
      <Section title={t.home.open} action={<Link href="/classes" className="link text-sm">{t.home.allClasses}</Link>}>
        <CardGrid>
          {open.slice(0, 6).map((view) => <ClassCard key={view.cls.id} view={view} t={t} locale={locale} />)}
        </CardGrid>
      </Section>
      <section className="mt-14 grid gap-8 border-t border-line pt-10 sm:grid-cols-3">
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
