import Link from "next/link";
import { redirect } from "next/navigation";
import { GoogleButton } from "@/components/google-button";
import { SignupForm } from "@/components/signup-form";
import { getCurrentUser, getGoogleSignup } from "@/lib/auth";
import { googleEnabled } from "@/lib/google";
import { getI18n } from "@/lib/i18n";

export default async function SignupPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (await getCurrentUser()) redirect("/dashboard");
  const { t } = await getI18n();
  const { role, next: nextParam, google: fromGoogle } = await searchParams;
  const next = typeof nextParam === "string" ? nextParam : undefined;
  const google = fromGoogle ? await getGoogleSignup() : null;
  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-6">{t.form.signupTitle}</h1>
      <div className="card">
        {!google && googleEnabled() && <GoogleButton form={t.form} next={next} />}
        <SignupForm
          form={t.form}
          subjects={t.subjects}
          roles={t.roles}
          initialRole={role === "teacher" || role === "business" ? role : "student"}
          next={next}
          google={google ? { email: google.email, name: google.name } : undefined}
        />
      </div>
      <p className="mt-5 text-sm">
        {t.form.haveAccount} <Link href="/login" className="link">{t.nav.login}</Link>
      </p>
    </div>
  );
}
