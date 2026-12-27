import Link from "next/link";
import { readResetToken } from "@/lib/reset";
import { ResetPasswordForm } from "@/components/PasswordForms";
import { Logo } from "@/components/Logo";

export const metadata = { title: "Choose a new password · MyTapCut" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const creator = typeof token === "string" ? await readResetToken(token) : null;
  if (!creator || !token) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-12">
        <Link href="/" className="mb-6 flex min-h-11 items-center gap-2.5 self-start text-xl font-black tracking-tight"><Logo />MyTapCut</Link>
        <h1 className="text-[34px] font-black leading-none tracking-tighter">This link doesn&apos;t work anymore</h1>
        <p className="mt-3 text-[15px] font-semibold text-neutral-600">Reset links work for 1 hour and only once. Ask for a new one and use the newest email.</p>
        <Link href="/forgot-password" className="btn mt-6">Send me a new link</Link>
      </main>
    );
  }
  return <ResetPasswordForm token={token} email={creator.email} />;
}
