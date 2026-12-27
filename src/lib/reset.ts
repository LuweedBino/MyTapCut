import { createHash } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { db } from "./db";
import { sendEmail } from "./email";
import { env } from "./env";

// The reset link carries a signed token (no database table). It holds a fingerprint of the current
// password, so once the password changes the link stops working: each link can only be used once.
const PURPOSE = "reset-password";
const MINUTES = 60;
/** A new reset email can be sent this often per account. */
export const RESET_EVERY_SECONDS = 60;

function key() {
  return new TextEncoder().encode(env.authSecret);
}

function fingerprint(passwordHash: string) {
  return createHash("sha256").update(passwordHash).digest("base64url").slice(0, 16);
}

export async function resetLink(creator: { id: string; passwordHash: string }) {
  const token = await new SignJWT({ sub: creator.id, pw: fingerprint(creator.passwordHash), purpose: PURPOSE })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MINUTES}m`)
    .sign(key());
  return `${env.appUrl}/reset-password?token=${encodeURIComponent(token)}`;
}

/** The account a reset link is for, or null when it's broken, expired or already used. */
export async function readResetToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, key());
    if (payload.purpose !== PURPOSE || typeof payload.sub !== "string" || typeof payload.pw !== "string") return null;
    const creator = await db.creator.findUnique({ where: { id: payload.sub } });
    return creator && fingerprint(creator.passwordHash) === payload.pw ? creator : null;
  } catch {
    return null;
  }
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** `invite`: for an account an admin just made, whose owner has never had a password. */
export async function sendResetEmail(creator: { id: string; email: string; displayName: string; passwordHash: string }, invite = false) {
  const link = await resetLink(creator);
  const name = creator.displayName.split(" ")[0] || "there";
  const lead = invite ? "An account was made for you on MyTapCut, the video editor. Choose a password to start using it." : "";
  const ignore = invite
    ? `If it runs out, use "Forgot password?" on the sign-in page to get a new one.`
    : "If you didn't ask to reset your password, you can ignore this email. Your password stays the same.";
  await db.creator.update({ where: { id: creator.id }, data: { resetSentAt: new Date() } });
  await sendEmail({
    to: creator.email,
    subject: invite ? "Your MyTapCut account is ready" : "Reset your MyTapCut password",
    text: `Hi ${name},\n\n${lead ? `${lead}\n\n` : ""}Tap this link to choose a new password:\n${link}\n\nThe link works for ${MINUTES} minutes and only once. ${ignore}`,
    html: `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#171717">
<p style="font-size:20px;font-weight:900;margin:0 0 24px">MyTapCut</p>
<p style="font-size:16px;margin:0 0 16px">Hi ${escape(name)},</p>
<p style="font-size:16px;margin:0 0 24px">${lead || "Tap the button to choose a new password."}</p>
<p style="margin:0 0 24px"><a href="${link}" style="display:inline-block;background:#171717;color:#fff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:12px">Choose a new password</a></p>
<p style="font-size:13px;color:#737373;margin:0 0 8px">The link works for ${MINUTES} minutes and only once. If the button doesn't work, copy this into your browser:</p>
<p style="font-size:12px;color:#737373;word-break:break-all;margin:0 0 24px">${link}</p>
<p style="font-size:13px;color:#737373;margin:0">${ignore}</p>
</div>`,
  });
}
