import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";
import { getSettings } from "@/lib/settings";

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (!(await getSettings()).signupsOpen)
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-12">
        <Link href="/" className="mb-6 flex min-h-11 items-center gap-2.5 self-start text-xl font-black tracking-tight"><Logo />MyTapCut</Link>
        <h1 className="text-[34px] font-black leading-none tracking-tighter">Sign-ups are closed right now</h1>
        <p className="mt-3 text-[15px] font-semibold text-neutral-600">We aren&apos;t taking new accounts at the moment. Please try again later.</p>
        <Link href="/login" className="btn mt-6">I have an account</Link>
      </main>
    );
  return <AuthForm mode="signup" next={typeof next === "string" ? next : undefined} />;
}
