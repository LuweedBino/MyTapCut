import { saveSettings } from "@/app/actions/admin";
import { ActionForm } from "@/components/admin/ActionForm";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

function Switch({ name, on, title, text }: { name: string; on: boolean; title: string; text: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-4">
      <span className="flex-1"><b className="block">{title}</b><span className="text-sm text-neutral-600">{text}</span></span>
      <input type="checkbox" name={name} defaultChecked={on} className="peer sr-only" />
      <span aria-hidden className="neu-in relative h-9 w-16 shrink-0 rounded-full transition after:absolute after:left-1 after:top-1 after:h-7 after:w-7 after:rounded-full after:bg-neutral-400 after:transition peer-checked:after:translate-x-7 peer-checked:after:bg-(--p) peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-(--pt)" />
    </label>
  );
}

export default async function AdminSettings() {
  await requireAdmin();
  const s = await getSettings();
  return (
    <section className="card mx-auto max-w-lg">
      <h2 className="mb-4 text-lg font-black">Site settings</h2>
      <ActionForm action={saveSettings} button="Save settings" className="space-y-6">
        <Switch name="signupsOpen" on={s.signupsOpen} title="New sign-ups" text="Off: nobody new can join. You can still add users yourself." />
        <Switch name="aiOn" on={s.aiOn} title="AI helper" text="Off: script writing and the other AI helpers stop for everyone." />
        <div>
          <label className="label" htmlFor="aiPerDay">AI requests per person, per day</label>
          <input className="input" id="aiPerDay" name="aiPerDay" type="number" inputMode="numeric" min={0} max={100000} required defaultValue={s.aiPerDay} />
          <p className="mt-1.5 text-xs font-semibold text-neutral-500">0 means no limit. Admins have no limit.</p>
        </div>
        <div>
          <label className="label" htmlFor="vaultGb">Media Vault space per person (GB)</label>
          <input className="input" id="vaultGb" name="vaultGb" type="number" inputMode="numeric" min={1} max={1000} required defaultValue={s.vaultGb} />
          <p className="mt-1.5 text-xs font-semibold text-neutral-500">Making it smaller never deletes files. People over the limit just can&apos;t add more.</p>
        </div>
        <div>
          <label className="label" htmlFor="notice">Message to everyone</label>
          <input className="input" id="notice" name="notice" maxLength={90} defaultValue={s.notice} placeholder="Empty: no message" autoComplete="off" />
          <p className="mt-1.5 text-xs font-semibold text-neutral-500">Shows in a bar at the top of the app for people who are signed in. They can close it.</p>
        </div>
      </ActionForm>
    </section>
  );
}
