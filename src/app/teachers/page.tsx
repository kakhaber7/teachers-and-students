import type { Metadata } from "next";
import Form from "next/form";
import { Field, SubjectSelect } from "@/components/fields";
import { CardGrid, TeacherCard } from "@/components/ui";
import { listTeachers } from "@/lib/db";
import { getI18n } from "@/lib/i18n";
import { SUBJECTS } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t.nav.teachers };
}

export default async function TeachersPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { t } = await getI18n();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : undefined;
  const subject = SUBJECTS.find((option) => option === params.subject);
  const teachers = await listTeachers({ q, subject });
  return (
    <>
      <h1 className="mb-6">{t.nav.teachers}</h1>
      <Form action="/teachers" className="card mb-8 grid items-end gap-4 sm:grid-cols-[2fr_1fr_auto]">
        <Field label={t.filters.search}>
          <input name="q" type="search" className="input" placeholder={t.filters.teacherPlaceholder} defaultValue={q} />
        </Field>
        <Field label={t.filters.subject}>
          <SubjectSelect labels={t.subjects} anyLabel={t.filters.any} defaultValue={subject} />
        </Field>
        <button className="btn">{t.filters.apply}</button>
      </Form>
      {teachers.length === 0 ? (
        <p className="empty">{t.filters.noTeachers}</p>
      ) : (
        <CardGrid>
          {teachers.map((view) => <TeacherCard key={view.teacher.id} view={view} t={t} />)}
        </CardGrid>
      )}
    </>
  );
}
