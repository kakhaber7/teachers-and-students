import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Field, GradeSelect, SubjectSelect } from "@/components/fields";
import { CardGrid, ClassCard } from "@/components/ui";
import { listClasses } from "@/lib/db";
import { getI18n } from "@/lib/i18n";
import { MODES, SUBJECTS } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t.nav.classes };
}

export default async function ClassesPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { t, locale } = await getI18n();
  const params = await searchParams;
  const filter = {
    q: typeof params.q === "string" ? params.q.trim() : undefined,
    subject: SUBJECTS.find((subject) => subject === params.subject),
    grade: Number(params.grade) || undefined,
    mode: MODES.find((mode) => mode === params.mode),
    available: params.available === "1",
  };
  const classes = await listClasses(filter);
  const isFiltered = Object.values(filter).some(Boolean);

  return (
    <>
      <h1 className="mb-6">{t.nav.classes}</h1>
      {/* The key resets the fields when the filters are cleared. */}
      <Form action="/classes" key={JSON.stringify(filter)} className="card mb-8 grid grid-cols-2 items-end gap-3 sm:gap-4 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">
        <div className="col-span-2 lg:col-span-1"><Field label={t.filters.search}>
          <input name="q" type="search" className="input" placeholder={t.filters.classPlaceholder} defaultValue={filter.q} />
        </Field></div>
        <Field label={t.filters.subject}>
          <SubjectSelect labels={t.subjects} anyLabel={t.filters.any} defaultValue={filter.subject} />
        </Field>
        <Field label={t.filters.grade}>
          <GradeSelect anyLabel={t.filters.any} defaultValue={filter.grade} />
        </Field>
        <Field label={t.filters.mode}>
          <select name="mode" className="input" defaultValue={filter.mode}>
            <option value="">{t.filters.any}</option>
            {MODES.map((mode) => <option key={mode} value={mode}>{t.modes[mode]}</option>)}
          </select>
        </Field>
        <button className="btn">{t.filters.apply}</button>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm col-span-2 lg:col-span-5">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="available" value="1" defaultChecked={filter.available} className="size-4 accent-brand" />
            {t.filters.available}
          </label>
          {isFiltered && <Link href="/classes" className="link">{t.filters.clear}</Link>}
        </div>
      </Form>
      {classes.length === 0 ? (
        <p className="empty">{t.filters.noClasses}</p>
      ) : (
        <CardGrid>
          {classes.map((view) => <ClassCard key={view.cls.id} view={view} t={t} locale={locale} />)}
        </CardGrid>
      )}
    </>
  );
}
