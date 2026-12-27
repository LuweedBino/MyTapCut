"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { emailOn } from "@/lib/env";
import { createSession, destroySession, getSessionCreator, needsConfirming } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { RESEND_SECONDS, sendVerifyEmail } from "@/lib/verify";
import { readResetToken, RESET_EVERY_SECONDS, sendResetEmail } from "@/lib/reset";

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
  if (!(await getSettings()).signupsOpen) return { error: "New sign-ups are closed right now. Please try again later." };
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
  if (creator.pausedAt) return { error: "This account is paused. Please contact MyTapCut." };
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

const ForgotEmail = z.string().trim().toLowerCase().email("Enter a valid email");

/** "Forgot password?": emails a reset link. Says the same thing whether or not the account exists. */
export async function forgotPassword(_: FormState, form: FormData): Promise<FormState> {
  const parsed = ForgotEmail.safeParse(form.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const email = parsed.data;
  const creator = await db.creator.findUnique({ where: { email } });
  const recent = creator?.resetSentAt && Date.now() - creator.resetSentAt.getTime() < RESET_EVERY_SECONDS * 1000;
  if (creator && !recent) {
    try {
      await sendResetEmail(creator);
    } catch (e) {
      console.error("Reset email failed", e);
      return { error: "We couldn't send the email just now. Please try again in a minute." };
    }
  }
  return { ok: `If ${email} has a MyTapCut account, we've sent it a link to choose a new password. Check your inbox (and spam folder).` };
}

const NewPassword = z.object({
  token: z.string().min(1),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirm: z.string(),
});

/** The form behind the reset link: sets the new password and signs in. */
export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const parsed = NewPassword.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { token, password, confirm } = parsed.data;
  if (password !== confirm) return { error: "The two passwords don't match" };
  const creator = await readResetToken(token);
  if (!creator) return { error: "This link has expired or was already used. Ask for a new one." };
  // Opening the emailed link proves the email works, so it counts as confirmed too.
  await db.creator.update({
    where: { id: creator.id },
    data: { passwordHash: await bcrypt.hash(password, 10), emailVerifiedAt: creator.emailVerifiedAt ?? new Date(), signedOutAt: new Date() },
  });
  if (creator.pausedAt) return { error: "Your password is changed, but this account is paused. Please contact MyTapCut." };
  await createSession(creator.id);
  redirect("/dashboard/studio");
}
