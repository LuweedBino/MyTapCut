"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireCreator } from "@/lib/auth";
import { db } from "@/lib/db";
import { emailOn } from "@/lib/env";
import { sendEmailChangeLink } from "@/lib/emailChange";
import { RESEND_SECONDS } from "@/lib/verify";
import type { FormState } from "./auth";

const Name = z.string().trim().min(1, "Enter your name").max(80, "That name is too long");

export async function changeName(_: FormState, form: FormData): Promise<FormState> {
  const creator = await requireCreator();
  const parsed = Name.safeParse(form.get("displayName"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await db.creator.update({ where: { id: creator.id }, data: { displayName: parsed.data } });
  revalidatePath("/dashboard/account");
  return { ok: "Name saved" };
}

const Password = z.object({
  current: z.string().min(1, "Enter your current password"),
  password: z.string().min(8, "New password must be at least 8 characters"),
  confirm: z.string(),
});

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const creator = await requireCreator();
  const parsed = Password.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { current, password, confirm } = parsed.data;
  if (password !== confirm) return { error: "The two new passwords don't match" };
  if (!(await bcrypt.compare(current, creator.passwordHash))) return { error: "Your current password isn't right" };
  await db.creator.update({ where: { id: creator.id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  return { ok: "Password changed" };
}

const Email = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  current: z.string().min(1, "Enter your password"),
});

/** With email set up, the new address must confirm a link first (see /change-email); without it, it changes straight away. */
export async function changeEmail(_: FormState, form: FormData): Promise<FormState> {
  const creator = await requireCreator();
  const parsed = Email.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { email, current } = parsed.data;
  if (email === creator.email) return { error: "That's already your email" };
  if (!(await bcrypt.compare(current, creator.passwordHash))) return { error: "Your password isn't right" };
  if (await db.creator.findUnique({ where: { email } })) return { error: "Another account already uses that email" };
  if (!emailOn()) {
    await db.creator.update({ where: { id: creator.id }, data: { email } });
    revalidatePath("/dashboard/account");
    return { ok: `Email changed to ${email}` };
  }
  const wait = creator.verifySentAt ? RESEND_SECONDS - Math.floor((Date.now() - creator.verifySentAt.getTime()) / 1000) : 0;
  if (wait > 0) return { error: `Please wait ${wait} seconds before sending another email.` };
  try {
    await sendEmailChangeLink(creator, email);
  } catch (e) {
    console.error("Email change link failed", e);
    return { error: "We couldn't send the email just now. Please try again in a minute." };
  }
  await db.creator.update({ where: { id: creator.id }, data: { verifySentAt: new Date() } });
  return { ok: `Almost done! We sent a link to ${email}. Tap it to start using that email. Until then, keep signing in with ${creator.email}.` };
}
