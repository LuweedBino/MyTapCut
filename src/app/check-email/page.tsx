import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionCreator, needsConfirming } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { ResendConfirmation } from "@/components/ResendConfirmation";

export const metadata = { title: "Confirm your email · MyTapCut" };

export default async function CheckEmailPage({ searchParams }: { searchParams: Promise<{ bad?: string }> }) {
  const creator = await getSessionCreator();
  const { bad } = await searchParams;
  if (creator && !needsConfirming(creator)) redirect("/dashboard/studio");
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5 py-12">
      <Link href="/" className="mb-8 text-xl font-black tracking-tight">MyTapCut</Link>
      {bad && (
        <p className="mb-6 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
          That link didn&apos;t work. It may be more than 24 hours old.{creator ? " Send yourself a new one below." : " Sign in and we'll send you a new one."}
        </p>
      )}
      {creator ? (
        <>
          <span aria-hidden className="text-5xl">📬</span>
          <h1 className="mt-4 text-2xl font-bold">Check your email</h1>
          <p className="mt-2 text-sm text-neutral-600">
            We sent a link to <b className="text-neutral-900">{creator.email}</b>. Tap it to confirm your email and start editing.
          </p>
          <p className="mt-2 text-sm text-neutral-500">Can&apos;t find it? Look in your spam or promotions folder.</p>
          <ResendConfirmation />
          <form action={logout} className="mt-6 text-center text-sm text-neutral-500">
            Wrong email? <button className="font-semibold text-neutral-900">Sign out and start again</button>
          </form>
        </>
      ) : (
        <Link href="/login" className="btn">Sign in</Link>
      )}
    </main>
  );
}
