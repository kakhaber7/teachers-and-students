"use client";

import { startTransition, useActionState, useEffect, useMemo, useRef, useState } from "react";
import { errorId, FieldErrors } from "@/components/field";
import { useNotify, type Notice } from "@/components/notices";
import type { FormAction, FormState } from "@/lib/forms";

/** Always rendered, so screen readers announce a message when one appears. */
function Feedback({ state }: { state: FormState }) {
  return (
    <div aria-live="polite" className="text-sm *:mb-3 *:rounded-md *:px-3 *:py-2">
      {state.error && <p className="bg-danger-soft text-danger">{state.error}</p>}
      {state.ok && <p className="bg-brand-soft text-brand-dark">{state.ok}</p>}
    </div>
  );
}

/** A control's field name. Controls without a `name` of their own can use `data-field`. */
const fieldOf = (control: Element) =>
  (control as HTMLElement).dataset.field ?? control.getAttribute("name") ?? "";

export function ActionForm({ action, submitLabel, pendingLabel, focusAfter, children }: {
  action: FormAction;
  submitLabel: string;
  pendingLabel: string;
  /** Id of the element to focus when a successful submit replaces this form with something else. */
  focusAfter?: string;
  children: React.ReactNode;
}) {
  const [state, run, pending] = useActionState(action, {});
  const [edited, setEdited] = useState<string[]>([]);
  const form = useRef<HTMLFormElement>(null);
  const submitted = useRef(false);

  // An error disappears as soon as its field is changed.
  const errors = useMemo(
    () => Object.fromEntries(Object.entries(state.fields ?? {}).filter(([name]) => !edited.includes(name))),
    [state.fields, edited],
  );

  useEffect(() => {
    for (const control of form.current?.querySelectorAll("input, select, textarea") ?? []) {
      const name = fieldOf(control);
      if (errors[name]) {
        control.setAttribute("aria-invalid", "true");
        control.setAttribute("aria-describedby", errorId(name));
      } else {
        control.removeAttribute("aria-invalid");
        control.removeAttribute("aria-describedby");
      }
    }
  }, [errors]);

  useEffect(() => {
    if (!state.fields) return;
    const controls = form.current?.querySelectorAll<HTMLElement>(
      "input:not([type=hidden]), select, textarea",
    );
    [...(controls ?? [])].find((control) => state.fields?.[fieldOf(control)])?.focus();
  }, [state]);

  useEffect(
    () => () => {
      if (submitted.current && focusAfter) document.getElementById(focusAfter)?.focus();
    },
    [focusAfter],
  );

  return (
    <FieldErrors value={errors}>
      <form
        ref={form}
        className="grid gap-4"
        noValidate
        onChange={(event) => {
          const name = fieldOf(event.target as unknown as Element);
          if (errors[name]) setEdited((names) => [...names, name]);
        }}
        // Submitting this way keeps what was typed when the server reports an error;
        // <form action> would clear the fields.
        onSubmit={(event) => {
          event.preventDefault();
          if (pending) return;
          const data = new FormData(event.currentTarget);
          submitted.current = true;
          setEdited([]);
          startTransition(() => run(data));
        }}
      >
        {children}
        <div>
          <Feedback state={state} />
          {/* aria-disabled instead of disabled, so the button keeps keyboard focus. */}
          <button className="btn w-full" aria-disabled={pending}>
            {pending ? pendingLabel : submitLabel}
          </button>
        </div>
      </form>
    </FieldErrors>
  );
}

export function ActionButton({ action, label, name, className = "", confirmText, success }: {
  action: () => Promise<FormState>;
  label: string;
  /** Full name for screen readers, for when several buttons share a label. Must contain the label. */
  name?: string;
  className?: string;
  confirmText?: string;
  /** Shown by the surrounding <Notices> when the action works. */
  success?: Notice;
}) {
  const notify = useNotify();
  const [state, run, pending] = useActionState(async () => {
    const result = await action();
    if (!result.error && success) notify(success);
    return result;
  }, {});
  return (
    <div>
      <Feedback state={state} />
      <button
        type="button"
        className={`btn ${className}`}
        aria-label={name}
        aria-disabled={pending}
        onClick={() => {
          if (pending) return;
          if (!confirmText || window.confirm(confirmText)) startTransition(run);
        }}
      >
        {label}
      </button>
    </div>
  );
}
