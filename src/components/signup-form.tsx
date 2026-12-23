"use client";

import { useState } from "react";
import { googleSignup, signup } from "@/app/actions/account";
import { ActionForm } from "@/components/action-form";
import { Field, ProfileFields } from "@/components/fields";
import type { Dict } from "@/lib/i18n/en";
import type { Role } from "@/lib/types";

const ROLES: Role[] = ["student", "teacher", "business"];

export function SignupForm({ form, subjects, roles, initialRole, next, google }: {
  form: Dict["form"];
  subjects: Dict["subjects"];
  roles: Dict["roles"];
  initialRole: Role;
  next?: string;
  /** Set when the visitor came from Google: the email is known and no password is needed. */
  google?: { email: string; name: string };
}) {
  const [role, setRole] = useState(initialRole);
  return (
    <ActionForm action={google ? googleSignup : signup} submitLabel={form.signupTitle} pendingLabel={form.saving}>
      {next && <input type="hidden" name="next" value={next} />}
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">{form.accountType}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {ROLES.map((option) => (
            <label
              key={option}
              className="flex min-h-10 cursor-pointer items-center justify-center rounded-md border border-line px-2 text-center text-sm font-semibold has-checked:border-brand has-checked:bg-brand-soft has-checked:text-brand-dark has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
            >
              <input
                type="radio" name="role" value={option} className="sr-only"
                checked={role === option} onChange={() => setRole(option)}
              />
              {roles[option]}
            </label>
          ))}
        </div>
      </fieldset>
      {google ? (
        <p className="text-sm text-muted wrap-anywhere">
          {form.email}: <span className="font-semibold text-ink">{google.email}</span>
        </p>
      ) : (
        <>
          <Field name="email" label={form.email}>
            <input name="email" type="email" className="input" autoComplete="email" />
          </Field>
          <Field name="password" label={form.password} hint={form.passwordHint}>
            <input name="password" type="password" className="input" autoComplete="new-password" />
          </Field>
        </>
      )}
      <ProfileFields role={role} form={form} subjects={subjects} defaults={{ name: google?.name }} />
    </ActionForm>
  );
}
