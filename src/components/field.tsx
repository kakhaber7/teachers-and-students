"use client";

import { createContext, useContext } from "react";

/** Error text by field name. Provided by ActionForm, empty everywhere else. */
export const FieldErrors = createContext<Record<string, string>>({});

export const errorId = (name: string) => `${name}-error`;

export function FieldError({ name }: { name: string }) {
  const error = useContext(FieldErrors)[name];
  if (!error) return null;
  return (
    <p id={errorId(name)} className="mt-1.5 text-sm font-semibold text-danger">
      {error}
    </p>
  );
}

/** `name` is the name of the input inside, so its error can be shown here. */
export function Field({ label, hint, name, children }: {
  label: string;
  hint?: string;
  name?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="grid content-start gap-1.5 text-sm font-semibold">
        {label}
        {children}
        {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
      </label>
      {name && <FieldError name={name} />}
    </div>
  );
}
