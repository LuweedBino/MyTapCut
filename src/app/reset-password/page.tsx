import Link from "next/link";
import { readResetToken } from "@/lib/reset";
import { ResetPasswordForm } from "@/components/PasswordForms";

export const metadata = { title: "Choose a new password · MyTapCut" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const creator = typeof token === "string" ? await readResetToken(token) : null;
  if (!creator || !token) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5 py-12">
        <Link href="/" className="mb-8 text-xl font-black tracking-tight">MyTapCut</Link>
        <h1 className="text-2xl font-bold">This link doesn&apos;t work anymore</h1>
        <p className="mt-2 text-sm text-neutral-600">Reset links work for 1 hour and only once. Ask for a new one and use the newest email.</p>
        <Link href="/forgot-password" className="btn mt-6">Send me a new link</Link>
      </main>
    );
  }
  return <ResetPasswordForm token={token} email={creator.email} />;
}
