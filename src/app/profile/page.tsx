import { saveProfile } from "@/app/actions/account";
import { ActionForm } from "@/components/action-form";
import { ProfileFields } from "@/components/fields";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n";

export default async function ProfilePage() {
  const { passwordHash: _, googleId: __, ...profile } = await requireUser();
  const { t } = await getI18n();
  return (
    <div className="mx-auto max-w-lg">
      <h1>{t.nav.profile}</h1>
      <p className="mt-1 mb-6 text-muted wrap-anywhere">{t.roles[profile.role]}, {profile.email}</p>
      <div className="card">
        <ActionForm action={saveProfile} submitLabel={t.form.save} pendingLabel={t.form.saving}>
          <ProfileFields role={profile.role} form={t.form} subjects={t.subjects} defaults={profile} />
        </ActionForm>
      </div>
    </div>
  );
}
