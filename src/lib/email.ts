import { createTransport, type Transporter } from "nodemailer";
import { emailOn, env } from "./env";

let transport: Transporter | null = null;

/** Sends one email through the Gmail account in GMAIL_USER. Without Gmail set up, prints it to the server log. */
export async function sendEmail({ to, subject, text, html }: { to: string; subject: string; text: string; html: string }) {
  if (!emailOn()) {
    console.log(`[email not set up] To: ${to}\nSubject: ${subject}\n\n${text}`);
    return;
  }
  transport ??= createTransport({ service: "gmail", auth: { user: env.gmailUser, pass: env.gmailAppPassword } });
  await transport.sendMail({ from: `MyTapCut <${env.gmailUser}>`, to, subject, text, html });
}
