"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPassword, resetPassword, type FormState } from "@/app/actions/auth";
import { Submit } from "./Submit";

function Shell({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5 py-12">
      <Link href="/" className="mb-8 text-xl font-black tracking-tight">MyTapCut</Link>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-1 text-sm text-neutral-500">{lead}</p>
      {children}
    </main>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(forgotPassword, undefined);
  return (
    <Shell title="Forgot your password?" lead="Enter your email and we'll send you a link to choose a new one.">
      {state?.ok ? (
        <p className="mt-6 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">📬 {state.ok}</p>
      ) : (
        <form action={action} className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input className="input" id="email" name="email" type="email" required autoComplete="email" />
          </div>
          {state?.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
          <Submit className="btn w-full" pendingText="Sending…">Send me a link</Submit>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-neutral-500">
        Remembered it? <Link className="font-semibold text-neutral-900" href="/login">Sign in</Link>
      </p>
    </Shell>
  );
}

export function ResetPasswordForm({ token, email }: { token: string; email: string }) {
  const [state, action] = useActionState<FormState, FormData>(resetPassword, undefined);
  return (
    <Shell title="Choose a new password" lead={`For ${email}`}>
      <form action={action} className="mt-6 space-y-4">
        <input type="hidden" name="token" value={token} />
        <input type="email" name="username" value={email} autoComplete="username" readOnly hidden />
        <div>
          <label className="label" htmlFor="password">New password</label>
          <input className="input" id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
        </div>
        <div>
          <label className="label" htmlFor="confirm">Type it again</label>
          <input className="input" id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
        </div>
        {state?.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
        <Submit className="btn w-full" pendingText="Saving…">Save and sign in</Submit>
      </form>
    </Shell>
  );
}
