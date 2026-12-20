import Link from "next/link";
import { notFound } from "next/navigation";
import { removeStudent } from "@/app/actions/classes";
import { ActionButton } from "@/components/action-form";
import { enamel, Seats, Section, SubjectMark } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getClass, listApplicationsForTeacher } from "@/lib/db";
import { getI18n } from "@/lib/i18n";

export default async function ManageClassPage({ params }: { params: Promise<{ id: string }> }) {
  const teacher = await requireUser("teacher");
  const { id } = await params;
  const view = await getClass(id);
  if (view?.cls.teacherId !== teacher.id) notFound();
  const { t } = await getI18n();
  const students = (await listApplicationsForTeacher(teacher.id)).filter(
    ({ application }) => application.classId === id && application.status === "approved",
  );
  return (
    <>
      <div style={enamel(view.teacher.subject)}>
        <SubjectMark subject={view.teacher.subject} t={t}>
          <span className="font-normal text-muted"> · {t.cls.grade(view.cls.grade)}</span>
        </SubjectMark>
        <h1 className="mt-2">{view.cls.title}</h1>
        <div className="mt-4"><Seats active={view.active} capacity={view.cls.capacity} t={t} /></div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Link href={`/dashboard/classes/${id}/edit`} className="btn">{t.dash.edit}</Link>
        <Link href={`/classes/${id}`} className="btn btn-quiet">{t.dash.viewPublic}</Link>
      </div>
      <Section title={t.dash.students}>
        {students.length === 0 ? (
          <p className="empty">{t.dash.noStudents}</p>
        ) : (
          <ul className="card divide-y divide-line py-1">
            {students.map(({ application, student }) => (
              <li key={application.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="text-sm wrap-anywhere">
                  <p className="text-base font-semibold">{student.name}</p>
                  <p className="text-muted">{t.cls.grade(application.grade)}</p>
                  <p className="text-muted">{student.email}, {application.phone}</p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/messages/${student.id}`} className="btn btn-quiet">{t.nav.messages}</Link>
                  <ActionButton
                    action={removeStudent.bind(null, application.id)}
                    label={t.dash.remove}
                    className="btn-danger"
                    confirmText={t.dash.removeConfirm(student.name)}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
