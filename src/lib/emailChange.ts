import { SignJWT, jwtVerify } from "jose";
import { sendEmail } from "./email";
import { env } from "./env";

// Changing the sign-in email: the new address gets a signed link (no database table). The account only
// switches when that link is opened, so a typo can't lock anyone out. The token also holds the old email,
// so it stops working if the email changes some other way first.
const PURPOSE = "change-email";
const HOURS = 24;

function key() {
  return new TextEncoder().encode(env.authSecret);
}

export async function readEmailChangeToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, key());
    if (payload.purpose !== PURPOSE || typeof payload.sub !== "string" || typeof payload.from !== "string" || typeof payload.to !== "string") return null;
    return { creatorId: payload.sub, from: payload.from, to: payload.to };
  } catch {
    return null;
  }
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function card(name: string, lines: string, button?: { href: string; label: string }) {
  return `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#171717">
<p style="font-size:20px;font-weight:900;margin:0 0 24px">MyTapCut</p>
<p style="font-size:16px;margin:0 0 16px">Hi ${escape(name)},</p>
${lines}
${button ? `<p style="margin:0 0 24px"><a href="${button.href}" style="display:inline-block;background:#171717;color:#fff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:12px">${button.label}</a></p>
<p style="font-size:12px;color:#737373;word-break:break-all;margin:0 0 24px">${button.href}</p>` : ""}
</div>`;
}

export async function sendEmailChangeLink(creator: { id: string; email: string; displayName: string }, to: string) {
  const token = await new SignJWT({ sub: creator.id, from: creator.email, to, purpose: PURPOSE })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${HOURS}h`)
    .sign(key());
  const link = `${env.appUrl}/change-email?token=${encodeURIComponent(token)}`;
  const name = creator.displayName.split(" ")[0] || "there";
  await sendEmail({
    to,
    subject: "Confirm your new email for MyTapCut",
    text: `Hi ${name},\n\nTap this link to start using ${to} to sign in to MyTapCut:\n${link}\n\nThe link works for ${HOURS} hours. If you didn't ask for this, you can ignore this email.`,
    html: card(
      name,
      `<p style="font-size:16px;margin:0 0 24px">Tap the button to start using <b>${escape(to)}</b> to sign in to MyTapCut.</p>`,
      { href: link, label: "Use this email" },
    ) + `<p style="font-family:system-ui,sans-serif;font-size:13px;color:#737373;max-width:480px;margin:0 auto;padding:0 24px 24px">The link works for ${HOURS} hours. If you didn't ask for this, you can ignore this email.</p>`,
  });
}

/** A heads-up to the old address once the email has changed, in case it wasn't them. */
export async function sendEmailChangedNotice(name: string, oldEmail: string, newEmail: string) {
  const first = name.split(" ")[0] || "there";
  await sendEmail({
    to: oldEmail,
    subject: "Your MyTapCut email was changed",
    text: `Hi ${first},\n\nYour MyTapCut account now signs in with ${newEmail} instead of this address.\n\nIf you didn't do this, reply to this email straight away.`,
    html: card(
      first,
      `<p style="font-size:16px;margin:0 0 16px">Your MyTapCut account now signs in with <b>${escape(newEmail)}</b> instead of this address.</p>
<p style="font-size:14px;color:#737373;margin:0">If you didn't do this, reply to this email straight away.</p>`,
    ),
  });
}
