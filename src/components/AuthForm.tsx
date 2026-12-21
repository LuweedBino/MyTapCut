"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, signup, type FormState } from "@/app/actions/auth";
import { Submit } from "./Submit";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next?: string }) {
  const keep = next ? `?next=${encodeURIComponent(next)}` : "";
  const [state, action] = useActionState<FormState, FormData>(mode === "login" ? login : signup, undefined);
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5 py-12">
      <Link href="/" className="mb-8 text-xl font-black tracking-tight">MyTapCut</Link>
      <h1 className="text-2xl font-bold">{mode === "login" ? "Welcome back" : "Create your free account"}</h1>
      <p className="mt-1 text-sm text-neutral-500">
        {mode === "login" ? "Sign in to keep editing." : "Edit videos with AI, captions, B-roll and music — right in your browser."}
      </p>
      <form action={action} className="mt-6 space-y-4">
        {next && <input type="hidden" name="next" value={next} />}
        {mode === "signup" && (
          <div>
            <label className="label" htmlFor="displayName">Your name</label>
            <input className="input" id="displayName" name="displayName" required autoComplete="name" />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input className="input" id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <label className="label" htmlFor="password">Password</label>
            {mode === "login" && <Link href="/forgot-password" className="text-sm font-medium text-neutral-500 hover:text-neutral-900">Forgot password?</Link>}
          </div>
          <input className="input" id="password" name="password" type="password" required minLength={mode === "signup" ? 8 : undefined} autoComplete={mode === "login" ? "current-password" : "new-password"} />
        </div>
        {state?.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
        <Submit className="btn w-full" pendingText="One moment…">{mode === "login" ? "Sign in" : "Start editing"}</Submit>
      </form>
      <p className="mt-6 text-center text-sm text-neutral-500">
        {mode === "login" ? (
          <>New here? <Link className="font-semibold text-neutral-900" href={`/signup${keep}`}>Create an account</Link></>
        ) : (
          <>Have an account? <Link className="font-semibold text-neutral-900" href={`/login${keep}`}>Sign in</Link></>
        )}
      </p>
    </main>
  );
}
