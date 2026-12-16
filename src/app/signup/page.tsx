import Link from "next/link";
import { redirect } from "next/navigation";
import { SignupForm } from "@/components/signup-form";
import { getCurrentUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";

export default async function SignupPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (await getCurrentUser()) redirect("/dashboard");
  const { t } = await getI18n();
  const { role, next } = await searchParams;
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-6">{t.form.signupTitle}</h1>
      <div className="card">
        <SignupForm
          form={t.form}
          subjects={t.subjects}
          roles={t.roles}
          initialRole={role === "teacher" || role === "business" ? role : "student"}
          next={typeof next === "string" ? next : undefined}
        />
      </div>
      <p className="mt-5 text-sm">
        {t.form.haveAccount} <Link href="/login" className="link">{t.nav.login}</Link>
      </p>
    </div>
  );
}
