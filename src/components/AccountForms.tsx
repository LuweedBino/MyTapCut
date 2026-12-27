"use client";

import { useActionState, useEffect, useRef } from "react";
import { changeEmail, changeName, changePassword } from "@/app/actions/account";
import type { FormState } from "@/app/actions/auth";
import { Submit } from "./Submit";

export function Note({ state }: { state: FormState }) {
  if (state?.error) return <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>;
  if (state?.ok) return <p className="rounded-2xl bg-green-50 px-3 py-2 text-sm text-green-800">✓ {state.ok}</p>;
  return null;
}

/** Clears the password boxes once a change worked, so they aren't left filled in. */
function useClearOnOk(state: FormState) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) form.current?.querySelectorAll<HTMLInputElement>('input[type="password"]').forEach((i) => (i.value = ""));
  }, [state]);
  return form;
}

export function AccountForms({ name, email }: { name: string; email: string }) {
  const [nameState, nameAction] = useActionState<FormState, FormData>(changeName, undefined);
  const [emailState, emailAction] = useActionState<FormState, FormData>(changeEmail, undefined);
  const [pwState, pwAction] = useActionState<FormState, FormData>(changePassword, undefined);
  const emailForm = useClearOnOk(emailState);
  const pwForm = useClearOnOk(pwState);

  return (
    <div className="mt-6 space-y-5">
      <form action={nameAction} className="card space-y-3">
        <h2 className="text-lg font-black">Name</h2>
        <div>
          <label className="label" htmlFor="displayName">Your name</label>
          <input className="input" id="displayName" name="displayName" defaultValue={name} required maxLength={80} autoComplete="name" />
        </div>
        <Note state={nameState} />
        <Submit className="btn">Save name</Submit>
      </form>

      <form ref={emailForm} action={emailAction} className="card space-y-3">
        <h2 className="text-lg font-black">Email</h2>
        <p className="text-sm text-neutral-500">You sign in with <b className="text-neutral-900">{email}</b>.</p>
        <div>
          <label className="label" htmlFor="email">New email</label>
          <input className="input" id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="email-current">Your password</label>
          <input className="input" id="email-current" name="current" type="password" required autoComplete="current-password" />
        </div>
        <Note state={emailState} />
        <Submit className="btn" pendingText="Sending…">Change email</Submit>
      </form>

      <form ref={pwForm} action={pwAction} className="card space-y-3">
        <h2 className="text-lg font-black">Password</h2>
        <input type="email" name="username" value={email} autoComplete="username" readOnly hidden />
        <div>
          <label className="label" htmlFor="current">Current password</label>
          <input className="input" id="current" name="current" type="password" required autoComplete="current-password" />
        </div>
        <div>
          <label className="label" htmlFor="password">New password</label>
          <input className="input" id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
        </div>
        <div>
          <label className="label" htmlFor="confirm">Type the new password again</label>
          <input className="input" id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
        </div>
        <Note state={pwState} />
        <Submit className="btn">Change password</Submit>
      </form>
    </div>
  );
}
