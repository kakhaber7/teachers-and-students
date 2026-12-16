import { notFound } from "next/navigation";
import { ClassForm } from "@/components/class-form";
import { requireUser } from "@/lib/auth";
import { getClass } from "@/lib/db";
import { getI18n } from "@/lib/i18n";

export default async function EditClassPage({ params }: { params: Promise<{ id: string }> }) {
  const teacher = await requireUser("teacher");
  const view = await getClass((await params).id);
  if (view?.cls.teacherId !== teacher.id) notFound();
  const { t, locale } = await getI18n();
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6">{t.form.editClass}</h1>
      <div className="card"><ClassForm cls={view.cls} form={t.form} modes={t.modes} locale={locale} /></div>
    </div>
  );
}
