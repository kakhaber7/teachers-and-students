import { ClassForm } from "@/components/class-form";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";

export default async function NewClassPage() {
  await requireUser("teacher");
  const { t, locale } = await getI18n();
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6">{t.form.createClass}</h1>
      <div className="card"><ClassForm form={t.form} modes={t.modes} locale={locale} /></div>
    </div>
  );
}
