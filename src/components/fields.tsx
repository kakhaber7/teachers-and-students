import type { Dict } from "@/lib/i18n/en";
import { GRADES, SUBJECTS, type Role } from "@/lib/types";

export function Field({ label, hint, children }: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid content-start gap-1.5 text-sm font-semibold">
      {label}
      {children}
      {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
    </label>
  );
}

export function GradeSelect({ defaultValue, anyLabel }: { defaultValue?: number; anyLabel?: string }) {
  return (
    <select name="grade" className="input" defaultValue={defaultValue ?? ""}>
      {anyLabel ? <option value="">{anyLabel}</option> : <option value="" disabled hidden />}
      {GRADES.map((grade) => <option key={grade}>{grade}</option>)}
    </select>
  );
}

export function SubjectSelect({ labels, defaultValue, anyLabel }: {
  labels: Dict["subjects"];
  defaultValue?: string;
  anyLabel?: string;
}) {
  return (
    <select name="subject" className="input" defaultValue={defaultValue}>
      {anyLabel && <option value="">{anyLabel}</option>}
      {SUBJECTS.map((subject) => <option key={subject} value={subject}>{labels[subject]}</option>)}
    </select>
  );
}

export type ProfileDefaults = Partial<{
  name: string;
  phone: string;
  subject: string;
  city: string;
  experienceYears: number;
  bio: string;
  grade: number;
  industry: string;
}>;

/** The fields that depend on the account type. Used by both sign-up and the profile page. */
export function ProfileFields({ role, form, subjects, defaults = {} }: {
  role: Role;
  form: Dict["form"];
  subjects: Dict["subjects"];
  defaults?: ProfileDefaults;
}) {
  return (
    <>
      <Field label={role === "business" ? form.companyName : form.name}>
        <input
          name="name"
          className="input"
          autoComplete={role === "business" ? "organization" : "name"}
          defaultValue={defaults.name}
        />
      </Field>
      <Field label={form.phone}>
        <input name="phone" type="tel" className="input" autoComplete="tel" defaultValue={defaults.phone} />
      </Field>
      {role === "student" && (
        <Field label={form.grade}><GradeSelect defaultValue={defaults.grade} /></Field>
      )}
      {role === "business" && (
        <Field label={form.industry}>
          <input name="industry" className="input" defaultValue={defaults.industry} />
        </Field>
      )}
      {role === "teacher" && (
        <>
          <Field label={form.subject}>
            <SubjectSelect labels={subjects} defaultValue={defaults.subject} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={form.city}>
              <input name="city" className="input" autoComplete="address-level2" defaultValue={defaults.city} />
            </Field>
            <Field label={form.experience}>
              <input
                name="experienceYears" type="number" min={0} max={70} className="input"
                defaultValue={defaults.experienceYears}
              />
            </Field>
          </div>
          <Field label={form.bio}>
            <textarea name="bio" rows={4} className="input" defaultValue={defaults.bio} />
          </Field>
        </>
      )}
    </>
  );
}
