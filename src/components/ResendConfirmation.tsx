"use client";

import { useActionState } from "react";
import { resendConfirmation, type FormState } from "@/app/actions/auth";
import { Submit } from "./Submit";

export function ResendConfirmation() {
  const [state, action] = useActionState<FormState, FormData>(resendConfirmation, undefined);
  return (
    <form action={action} className="mt-6 space-y-3">
      {state?.error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      {state?.ok && <p className="rounded-2xl bg-green-50 px-3 py-2 text-sm text-green-800">{state.ok}</p>}
      <Submit className="btn-secondary w-full" pendingText="Sending…">Send it again</Submit>
    </form>
  );
}
