"use client";

import { startTransition, useActionState } from "react";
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

export function ActionForm({ action, submitLabel, pendingLabel, children }: {
  action: FormAction;
  submitLabel: string;
  pendingLabel: string;
  children: React.ReactNode;
}) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form
      className="grid gap-4"
      noValidate
      // Submitting this way keeps what was typed when the server reports an error;
      // <form action> would clear the fields.
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => run(data));
      }}
    >
      {children}
      <div>
        <Feedback state={state} />
        <button className="btn w-full" disabled={pending}>
          {pending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}

export function ActionButton({ action, label, className = "", confirmText }: {
  action: () => Promise<FormState>;
  label: string;
  className?: string;
  confirmText?: string;
}) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <div>
      <Feedback state={state} />
      <button
        type="button"
        className={`btn ${className}`}
        disabled={pending}
        onClick={() => {
          if (!confirmText || window.confirm(confirmText)) startTransition(run);
        }}
      >
        {label}
      </button>
    </div>
  );
}
