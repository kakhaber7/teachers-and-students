import Link from "next/link";
import {
  acceptSponsorship, approveApplication, declineSponsorship, rejectApplication,
} from "@/app/actions/classes";
import { ActionButton } from "@/components/action-form";
import { Notices } from "@/components/notices";
import { CardGrid, ClassCard, Section, Status } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { formatDate, localDate } from "@/lib/dates";
import {
  listApplicationsForStudent, listApplicationsForTeacher, listClasses,
  listSponsorshipsForBusiness, listSponsorshipsForTeacher, type ApplicationView,
} from "@/lib/db";
import { getI18n } from "@/lib/i18n";

async function TeacherDashboard({ id }: { id: string }) {
  const [{ t, locale }, classes, applications, sponsorships] = await Promise.all([
    getI18n(), listClasses({ teacherId: id }), listApplicationsForTeacher(id), listSponsorshipsForTeacher(id),
  ]);
  const requests = applications.filter(({ application }) => application.status === "pending");
  const offers = sponsorships.filter(({ sponsorship }) => sponsorship.status === "pending");
  return (
    <Notices>
      <Section title={t.dash.requests}>
        {requests.length === 0 ? (
          <p className="empty">{t.dash.noRequests}</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {requests.map(({ application, student, view }) => (
              <article key={application.id} className="card">
                <p>
                  <strong>{student.name}</strong> {t.dash.applied}{" "}
                  <Link href={`/dashboard/classes/${view.cls.id}`} className="link">{view.cls.title}</Link>
                </p>
                <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span>{t.dash.studentGrade}: <strong>{t.cls.grade(application.grade)}</strong></span>
                  <span>{t.dash.classGrade}: <strong>{t.cls.grade(view.cls.grade)}</strong></span>
                  {application.grade !== view.cls.grade && (
                    <span className="rounded bg-wait-soft px-2 py-0.5 text-xs font-semibold text-wait">
                      {t.dash.differentGrade}
                    </span>
                  )}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {t.cls.seats(view.active, view.cls.capacity)}.{" "}
                  {t.dash.sentOn(formatDate(localDate(application.createdAt), locale))}.
                </p>
                <p className="mt-3 text-sm wrap-anywhere whitespace-pre-line">{application.message}</p>
                <p className="mt-3 text-xs text-muted">{t.dash.contactAfter}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <ActionButton
                    action={approveApplication.bind(null, application.id)}
                    label={t.dash.approve}
                    name={`${t.dash.approve}: ${student.name}`}
                    success={{
                      text: t.dash.approvedNotice(student.name, view.cls.title),
                      href: `/messages/${student.id}`,
                      linkLabel: t.dash.writeTo,
                    }}
                  />
                  <ActionButton
                    action={rejectApplication.bind(null, application.id)}
                    label={t.dash.decline}
                    name={`${t.dash.decline}: ${student.name}`}
                    className="btn-danger"
                    success={{ text: t.dash.declinedNotice(student.name, view.cls.title) }}
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </Section>
      {offers.length > 0 && (
        <Section title={t.dash.offers}>
          <div className="grid gap-4 lg:grid-cols-2">
            {offers.map(({ sponsorship, business }) => (
              <article key={sponsorship.id} className="card">
                <p><strong>{business.name}</strong>, {business.industry}</p>
                <p className="mt-2 text-sm wrap-anywhere whitespace-pre-line">{sponsorship.message}</p>
                <p className="mt-3 text-sm text-muted wrap-anywhere">
                  {t.dash.contact}: {business.email}, {business.phone}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <ActionButton
                    action={acceptSponsorship.bind(null, sponsorship.id)}
                    label={t.dash.accept}
                    name={`${t.dash.accept}: ${business.name}`}
                    success={{
                      text: t.dash.acceptedNotice(business.name),
                      href: `/teachers/${id}`,
                      linkLabel: t.dash.viewProfile,
                    }}
                  />
                  <ActionButton
                    action={declineSponsorship.bind(null, sponsorship.id)}
                    label={t.dash.decline}
                    name={`${t.dash.decline}: ${business.name}`}
                    className="btn-danger"
                    success={{ text: t.dash.offerDeclinedNotice(business.name) }}
                  />
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}
      <Section title={t.dash.myClasses} action={<Link href="/dashboard/classes/new" className="btn">{t.dash.newClass}</Link>}>
        {classes.length === 0 ? (
          <p className="empty">{t.dash.noClassesTeacher}</p>
        ) : (
          <CardGrid>
            {classes.map((view) => (
              <ClassCard key={view.cls.id} view={view} t={t} locale={locale} href={`/dashboard/classes/${view.cls.id}`} />
            ))}
          </CardGrid>
        )}
      </Section>
    </Notices>
  );
}

async function StudentDashboard({ id }: { id: string }) {
  const [{ t, locale }, applications] = await Promise.all([getI18n(), listApplicationsForStudent(id)]);
  const approved = applications.filter(({ application }) => application.status === "approved");
  const waiting = applications.filter(({ application }) => application.status === "pending");
  const earlier = applications.filter(({ application }) => !["approved", "pending"].includes(application.status));

  const list = (items: ApplicationView[]) => (
    <ul className="card divide-y divide-line py-1">
      {items.map(({ application, view }) => (
        <li key={application.id} className="flex items-center justify-between gap-4 py-3">
          <span>
            <Link href={`/classes/${view.cls.id}`} className="link">{view.cls.title}</Link>
            <span className="block text-sm text-muted">
              {view.teacher.name}. {t.dash.sentOn(formatDate(localDate(application.createdAt), locale))}.
            </span>
          </span>
          <Status status={application.status} t={t} />
        </li>
      ))}
    </ul>
  );

  return (
    <>
      {waiting.length > 0 && <Section title={t.dash.waiting}>{list(waiting)}</Section>}
      <Section title={t.dash.studentClasses} action={<Link href="/classes" className="btn">{t.dash.browse}</Link>}>
        {approved.length === 0 ? (
          <p className="empty">{t.dash.noClassesStudent}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {approved.map(({ application, view }) => (
              <div key={application.id} className="grid grid-rows-[1fr_auto] gap-2">
                <ClassCard view={view} t={t} locale={locale} />
                <p className="px-1 text-sm text-muted wrap-anywhere">
                  {t.dash.contact}: {view.teacher.email}, {view.teacher.phone}.{" "}
                  <Link href={`/messages/${view.teacher.id}`} className="link">{t.apply.openChat}</Link>
                </p>
              </div>
            ))}
          </div>
        )}
      </Section>
      {earlier.length > 0 && <Section title={t.dash.earlier}>{list(earlier)}</Section>}
    </>
  );
}

async function BusinessDashboard({ id }: { id: string }) {
  const [{ t }, sponsorships] = await Promise.all([getI18n(), listSponsorshipsForBusiness(id)]);
  return (
    <Section title={t.dash.sponsorships} action={<Link href="/teachers" className="btn">{t.dash.browseTeachers}</Link>}>
      {sponsorships.length === 0 ? (
        <p className="empty">{t.dash.noSponsorships}</p>
      ) : (
        <ul className="card divide-y divide-line py-1">
          {sponsorships.map(({ sponsorship, teacher }) => (
            <li key={sponsorship.id} className="flex items-center justify-between gap-4 py-3">
              <span>
                <Link href={`/teachers/${teacher.id}`} className="link">{teacher.name}</Link>
                <span className="block text-sm text-muted">{t.subjects[teacher.subject]}, {teacher.city}</span>
                {sponsorship.status === "accepted" && (
                  <span className="block text-sm text-muted wrap-anywhere">{teacher.email}, {teacher.phone}</span>
                )}
              </span>
              <Status status={sponsorship.status} t={t} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

const DASHBOARDS = { teacher: TeacherDashboard, student: StudentDashboard, business: BusinessDashboard };

export default async function DashboardPage() {
  const user = await requireUser();
  const { t } = await getI18n();
  const Dashboard = DASHBOARDS[user.role];
  return (
    <>
      <h1>{t.dash.hello(user.name)}</h1>
      <Dashboard id={user.id} />
    </>
  );
}
