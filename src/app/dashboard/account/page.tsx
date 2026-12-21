import { requireCreator } from "@/lib/auth";
import { AccountForms } from "@/components/AccountForms";

export const metadata = { title: "Account · MyTapCut" };

const NOTES: Record<string, { text: string; good: boolean }> = {
  done: { text: "Your email is changed. Use your new email to sign in from now on.", good: true },
  bad: { text: "That email link didn't work. It may be more than 24 hours old. Try changing your email again.", good: false },
  taken: { text: "Another account started using that email in the meantime, so your email wasn't changed.", good: false },
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const creator = await requireCreator();
  const { email } = await searchParams;
  const note = email ? NOTES[email] : undefined;
  return (
    <div className="mx-auto max-w-lg py-6">
      <h1 className="text-2xl font-bold tracking-tight">Your account</h1>
      <p className="mt-1 text-sm text-neutral-500">Change your name, email or password.</p>
      {note && <p className={`mt-4 rounded-lg px-3 py-2 text-sm ${note.good ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-900"}`}>{note.text}</p>}
      <AccountForms name={creator.displayName} email={creator.email} />
    </div>
  );
}
