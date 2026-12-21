import { SignJWT, jwtVerify } from "jose";
import { db } from "./db";
import { sendEmail } from "./email";
import { env } from "./env";

// The confirmation link carries a signed token (no database table): who it's for, which email, and when it expires.
const PURPOSE = "verify-email";
const HOURS = 24;
/** "Send it again" waits this long between emails. */
export const RESEND_SECONDS = 60;

function key() {
  return new TextEncoder().encode(env.authSecret);
}

export async function verifyLink(creatorId: string, email: string) {
  const token = await new SignJWT({ sub: creatorId, email, purpose: PURPOSE })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${HOURS}h`)
    .sign(key());
  return `${env.appUrl}/verify?token=${encodeURIComponent(token)}`;
}

/** The account id the link confirms, or null when it's broken or expired. */
export async function readVerifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, key());
    if (payload.purpose !== PURPOSE || typeof payload.sub !== "string" || typeof payload.email !== "string") return null;
    return { creatorId: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export async function sendVerifyEmail(creator: { id: string; email: string; displayName: string }) {
  const link = await verifyLink(creator.id, creator.email);
  const name = creator.displayName.split(" ")[0] || "there";
  await sendEmail({
    to: creator.email,
    subject: "Confirm your email for MyTapCut",
    text: `Hi ${name},\n\nTap this link to confirm your email and start editing:\n${link}\n\nThe link works for ${HOURS} hours. If you didn't sign up for MyTapCut, you can ignore this email.`,
    html: `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#171717">
<p style="font-size:20px;font-weight:900;margin:0 0 24px">MyTapCut</p>
<p style="font-size:16px;margin:0 0 16px">Hi ${escape(name)},</p>
<p style="font-size:16px;margin:0 0 24px">Tap the button to confirm your email and start editing.</p>
<p style="margin:0 0 24px"><a href="${link}" style="display:inline-block;background:#171717;color:#fff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:12px">Confirm my email</a></p>
<p style="font-size:13px;color:#737373;margin:0 0 8px">The link works for ${HOURS} hours. If the button doesn't work, copy this into your browser:</p>
<p style="font-size:12px;color:#737373;word-break:break-all;margin:0 0 24px">${link}</p>
<p style="font-size:13px;color:#737373;margin:0">If you didn't sign up for MyTapCut, you can ignore this email.</p>
</div>`,
  });
  await db.creator.update({ where: { id: creator.id }, data: { verifySentAt: new Date() } });
}
