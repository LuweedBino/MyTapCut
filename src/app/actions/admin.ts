"use server";

import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { emailOn } from "@/lib/env";
import { RESET_EVERY_SECONDS, sendResetEmail } from "@/lib/reset";
import { deleteObject } from "@/lib/storage";
import type { FormState } from "./auth";

// Everything the admin page can do. Each action checks the admin role itself (a server action can be
// called without opening the page), and writes a line in the history.

type Admin = Awaited<ReturnType<typeof requireAdmin>>;

async function log(admin: Admin, action: string, target = "") {
  await db.adminLog.create({ data: { adminName: admin.displayName, action, target } });
  revalidatePath("/dashboard/admin", "layout");
}

const NO_EMAIL = "Email isn't set up on this site, so nothing can be sent. Set a password instead.";
const SEND_FAILED = "We couldn't send the email just now. Please try again in a minute.";
const Password = z.string().min(8, "Password must be at least 8 characters").max(72, "That password is too long");
const Name = z.string().trim().min(1, "Enter a name").max(80, "That name is too long");
const Email = z.string().trim().toLowerCase().email("Enter a valid email");

/** The account a form is about. `other`: refuses the admin's own account, so nobody can lock themselves out. */
async function target(form: FormData, admin: Admin, other = false) {
  const user = await db.creator.findUnique({ where: { id: String(form.get("id") ?? "") } });
  if (!user) return { error: "That account doesn't exist any more" };
  if (other && user.id === admin.id) return { error: "You can't do this to your own account" };
  return { user };
}

const NewUser = z.object({ displayName: Name, email: Email, password: z.union([z.literal(""), Password]) });

/** With a password the account is ready to use; without one, its owner gets an email to choose their own. */
export async function createUser(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const parsed = NewUser.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { displayName, email, password } = parsed.data;
  if (!password && !emailOn()) return { error: NO_EMAIL };
  if (await db.creator.findUnique({ where: { email } })) return { error: "An account with that email exists" };
  const user = await db.creator.create({
    data: { displayName, email, passwordHash: await bcrypt.hash(password || randomBytes(32).toString("base64url"), 10), emailVerifiedAt: password ? new Date() : null },
  });
  await log(admin, "Made an account", email);
  if (password) return { ok: `${email} can sign in now` };
  try {
    await sendResetEmail(user, true);
  } catch (e) {
    console.error("Invite email failed", e);
    return { error: `The account is made, but the email didn't send. Open ${email} in the list and send it a password link.` };
  }
  return { ok: `We emailed ${email} a link to choose a password` };
}

const Details = z.object({ displayName: Name, email: Email });

export async function saveUser(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const { user, error } = await target(form, admin);
  if (!user) return { error };
  const parsed = Details.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { displayName, email } = parsed.data;
  if (displayName === user.displayName && email === user.email) return { ok: "Nothing to change" };
  if (email !== user.email && (await db.creator.findUnique({ where: { email } }))) return { error: "Another account already uses that email" };
  await db.creator.update({ where: { id: user.id }, data: { displayName, email } });
  await log(admin, "Changed name or email", email === user.email ? email : `${user.email} → ${email}`);
  return { ok: "Saved" };
}

export async function confirmUserEmail(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const { user, error } = await target(form, admin);
  if (!user) return { error };
  await db.creator.update({ where: { id: user.id }, data: { emailVerifiedAt: user.emailVerifiedAt ?? new Date() } });
  await log(admin, "Confirmed an email", user.email);
  return { ok: "Email confirmed" };
}

export async function sendUserReset(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const { user, error } = await target(form, admin);
  if (!user) return { error };
  if (!emailOn()) return { error: NO_EMAIL };
  if (user.resetSentAt && Date.now() - user.resetSentAt.getTime() < RESET_EVERY_SECONDS * 1000) return { error: "A link was sent less than a minute ago. Please wait a moment." };
  try {
    await sendResetEmail(user);
  } catch (e) {
    console.error("Reset email failed", e);
    return { error: SEND_FAILED };
  }
  await log(admin, "Emailed a password link", user.email);
  return { ok: `Sent to ${user.email}. The link works for 1 hour.` };
}

/** Sets a password and signs the account out everywhere, so only the new password gets in. */
export async function setUserPassword(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const { user, error } = await target(form, admin, true);
  if (!user) return { error };
  const parsed = Password.safeParse(form.get("password"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await db.creator.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(parsed.data, 10), signedOutAt: new Date() } });
  await log(admin, "Set a new password", user.email);
  return { ok: "Password set. They need to sign in again with it." };
}

export async function signOutUser(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const { user, error } = await target(form, admin, true);
  if (!user) return { error };
  await db.creator.update({ where: { id: user.id }, data: { signedOutAt: new Date() } });
  await log(admin, "Signed out everywhere", user.email);
  return { ok: "Signed out on every device" };
}

export async function pauseUser(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const { user, error } = await target(form, admin, true);
  if (!user) return { error };
  const pause = form.get("pause") === "yes";
  await db.creator.update({ where: { id: user.id }, data: { pausedAt: pause ? new Date() : null } });
  await log(admin, pause ? "Paused an account" : "Un-paused an account", user.email);
  return { ok: pause ? "Paused. They can't sign in." : "They can use MyTapCut again" };
}

export async function setUserRole(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const { user, error } = await target(form, admin, true);
  if (!user) return { error };
  const role = form.get("role") === "admin" ? "admin" : "user";
  if (role === "admin" && !user.emailVerifiedAt) return { error: "Their email has to be confirmed first" };
  await db.creator.update({ where: { id: user.id }, data: { role } });
  await log(admin, role === "admin" ? "Made someone an admin" : "Removed an admin", user.email);
  return { ok: role === "admin" ? "They're an admin now" : "They're a normal user again" };
}

export async function deleteUser(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const { user, error } = await target(form, admin, true);
  if (!user) return { error };
  if (user.role === "admin") return { error: "Remove their admin role first" };
  if (String(form.get("typed") ?? "").trim().toLowerCase() !== user.email) return { error: "Type their email exactly to delete the account" };
  const files = await db.vaultItem.findMany({ where: { creatorId: user.id }, select: { key: true } });
  await db.creator.delete({ where: { id: user.id } });
  await log(admin, `Deleted an account and its ${files.length} files`, user.email);
  for (let i = 0; i < files.length; i += 20) await Promise.all(files.slice(i, i + 20).map((f) => deleteObject(f.key)));
  redirect("/dashboard/admin/users?deleted=1");
}

const Settings = z.object({
  signupsOpen: z.literal("on").optional().transform(Boolean),
  aiOn: z.literal("on").optional().transform(Boolean),
  aiPerDay: z.coerce.number({ error: "Enter a number of AI requests" }).int("Use a whole number of AI requests").min(0, "AI requests can't be below 0").max(100_000, "That's too many AI requests"),
  vaultGb: z.coerce.number({ error: "Enter a number of GB" }).int("Use a whole number of GB").min(1, "Give at least 1 GB").max(1000, "Give at most 1000 GB"),
  notice: z.string().trim().max(90, "Keep the message under 90 characters"),
});

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const parsed = Settings.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const s = parsed.data;
  await db.siteSettings.upsert({ where: { id: 1 }, create: { id: 1, ...s }, update: s });
  await log(
    admin,
    "Changed the settings",
    `Sign-ups ${s.signupsOpen ? "on" : "off"}, AI ${s.aiOn ? "on" : "off"}, ${s.aiPerDay ? `${s.aiPerDay} AI requests a day` : "no AI limit"}, ${s.vaultGb} GB each, ${s.notice ? `message “${s.notice}”` : "no message"}`,
  );
  revalidatePath("/dashboard", "layout");
  return { ok: "Settings saved. They work straight away." };
}

/** Sent to the admin's own address, to check that the site's emails arrive. */
export async function sendTestEmail(): Promise<FormState> {
  const admin = await requireAdmin();
  if (!emailOn()) return { error: "Email isn't set up on this site" };
  try {
    const text = "This is a test from your MyTapCut admin page. Emails are working.";
    await sendEmail({ to: admin.email, subject: "MyTapCut test email", text, html: `<p>${text}</p>` });
  } catch (e) {
    console.error("Test email failed", e);
    return { error: SEND_FAILED };
  }
  return { ok: `Sent to ${admin.email}` };
}
