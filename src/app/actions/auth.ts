"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { emailOn } from "@/lib/env";
import { createSession, destroySession, getSessionCreator, needsConfirming } from "@/lib/auth";
import { RESEND_SECONDS, sendVerifyEmail } from "@/lib/verify";

export type FormState = { error?: string; ok?: string } | undefined;

/** Where to go after signing in: a path on this site, else the editor. */
function nextPath(form: FormData) {
  const next = String(form.get("next") ?? "");
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/dashboard/studio";
}

const Signup = z.object({
  displayName: z.string().trim().min(1, "Enter your name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function signup(_: FormState, form: FormData): Promise<FormState> {
  const parsed = Signup.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { displayName, email, password } = parsed.data;
  if (await db.creator.findUnique({ where: { email } })) return { error: "An account with that email exists" };
  const creator = await db.creator.create({
    // Before Gmail is set up there's no confirmation step, so these accounts count as confirmed.
    data: { displayName, email, passwordHash: await bcrypt.hash(password, 10), emailVerifiedAt: emailOn() ? null : new Date() },
  });
  await createSession(creator.id);
  if (needsConfirming(creator)) {
    // A failed send still leaves the account; the check-email page has "Send it again".
    await sendVerifyEmail(creator).catch((e) => console.error("Confirmation email failed", e));
    redirect("/check-email");
  }
  redirect(nextPath(form));
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const creator = await db.creator.findUnique({ where: { email } });
  if (!creator || !(await bcrypt.compare(password, creator.passwordHash))) return { error: "Wrong email or password" };
  await createSession(creator.id);
  redirect(nextPath(form));
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

/** "Send it again" on the check-email page. */
export async function resendConfirmation(): Promise<FormState> {
  const creator = await getSessionCreator();
  if (!creator) redirect("/login");
  if (!needsConfirming(creator)) redirect("/dashboard/studio");
  const wait = creator.verifySentAt ? RESEND_SECONDS - Math.floor((Date.now() - creator.verifySentAt.getTime()) / 1000) : 0;
  if (wait > 0) return { error: `Please wait ${wait} seconds before sending another email.` };
  try {
    await sendVerifyEmail(creator);
  } catch (e) {
    console.error("Confirmation email failed", e);
    return { error: "We couldn't send the email just now. Please try again in a minute." };
  }
  return { ok: `Sent! Check ${creator.email} (and your spam folder).` };
}
