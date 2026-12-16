import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/app/actions/account";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/fields";
import { getCurrentUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (await getCurrentUser()) redirect("/dashboard");
  const { t } = await getI18n();
  const { next } = await searchParams;
  const signupHref = typeof next === "string" ? `/signup?next=${encodeURIComponent(next)}` : "/signup";
  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6">{t.form.loginTitle}</h1>
      <div className="card">
        <ActionForm action={login} submitLabel={t.form.loginTitle} pendingLabel={t.form.saving}>
          {typeof next === "string" && <input type="hidden" name="next" value={next} />}
          <Field name="email" label={t.form.email}>
            <input name="email" type="email" className="input" autoComplete="email" />
          </Field>
          <Field name="password" label={t.form.password}>
            <input name="password" type="password" className="input" autoComplete="current-password" />
          </Field>
        </ActionForm>
      </div>
      <p className="mt-5 text-sm">
        {t.form.noAccount} <Link href={signupHref} className="link">{t.nav.signup}</Link>
      </p>
    </div>
  );
}
