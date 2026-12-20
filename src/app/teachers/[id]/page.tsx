import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { offerSponsorship } from "@/app/actions/classes";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/fields";
import { CardGrid, ClassCard, enamel, Section, Sponsors, SubjectMark } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { getTeacher, listClasses, listSponsorshipsForBusiness } from "@/lib/db";
import { getI18n } from "@/lib/i18n";
import type { Dict } from "@/lib/i18n/en";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getTeacher((await params).id))?.teacher.name };
}

/** Only companies see this. */
async function SponsorPanel({ teacherId, t }: { teacherId: string; t: Dict }) {
  const user = await getCurrentUser();
  if (user?.role !== "business") return null;
  const offers = await listSponsorshipsForBusiness(user.id);
  const status = offers.find(({ teacher }) => teacher.id === teacherId)?.sponsorship.status;
  return (
    <aside className="card">
      <h2>{t.sponsor.title}</h2>
      {status === "pending" || status === "accepted" ? (
        <p className="mt-2 text-sm text-muted">{t.sponsor[status]}</p>
      ) : (
        <>
          <p className="mt-2 mb-4 text-sm text-muted">{t.sponsor.text}</p>
          <ActionForm action={offerSponsorship} submitLabel={t.sponsor.submit} pendingLabel={t.form.saving}>
            <input type="hidden" name="teacherId" value={teacherId} />
            <Field name="message" label={t.sponsor.message}>
              <textarea name="message" rows={3} className="input" />
            </Field>
          </ActionForm>
        </>
      )}
    </aside>
  );
}

export default async function TeacherPage({ params }: Props) {
  const { id } = await params;
  const view = await getTeacher(id);
  if (!view) notFound();
  const [{ t, locale }, classes] = await Promise.all([getI18n(), listClasses({ teacherId: id })]);
  const { teacher, sponsors } = view;
  return (
    <>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <div style={enamel(teacher.subject)}>
          <SubjectMark subject={teacher.subject} t={t}>
            <span className="font-normal text-muted"> · {teacher.city}</span>
          </SubjectMark>
          <h1 className="mt-2">{teacher.name}</h1>
          <p className="mt-2 text-muted">{t.teacher.experience(teacher.experienceYears)}</p>
          <p className="mt-5 max-w-prose whitespace-pre-line">{teacher.bio}</p>
          <div className="mt-5"><Sponsors sponsors={sponsors} t={t} /></div>
        </div>
        <SponsorPanel teacherId={id} t={t} />
      </div>
      <Section title={t.teacher.classes}>
        {classes.length === 0 ? (
          <p className="empty">{t.teacher.noClasses}</p>
        ) : (
          <CardGrid>
            {classes.map((item) => <ClassCard key={item.cls.id} view={item} t={t} locale={locale} />)}
          </CardGrid>
        )}
      </Section>
    </>
  );
}
