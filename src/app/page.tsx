import Link from "next/link";
import { getCreator } from "@/lib/auth";
import { InstallApp } from "@/components/InstallApp";

const FEATURES = [
  { icon: "✨", title: "AI editing helper", text: "Tell it what you want and it builds your video with you: script, scenes, voiceover and one-tap fixes." },
  { icon: "🎞️", title: "B-roll builder", text: "Drop in your clips. AI sorts them into a story — hook, problem, solution, call to action — and cuts them to the beat." },
  { icon: "💬", title: "Auto captions", text: "Word-by-word captions made right in your browser, with styles, highlights and auto emoji." },
  { icon: "🪄", title: "Magic tools", text: "Transitions, keyframes, speed curves, green screen, masks, and cutting people out with no green screen." },
  { icon: "🎵", title: "Free music & sound effects", text: "Beats and sound effects you can use free, no licence worries." },
  { icon: "🗄️", title: "Media Vault", text: "Keep your clips, music and finished videos in one private place and pick up any project later." },
  { icon: "📱", title: "Works everywhere", text: "Phone, tablet, laptop or desktop — Mac, PC, Android or iPhone. Use it in your browser or install it like an app." },
];

export default async function Home() {
  const signedIn = !!(await getCreator());
  const start = signedIn ? "/dashboard/studio" : "/signup";
  return (
    <main className="min-h-dvh bg-white text-neutral-900">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <span className="text-xl font-black tracking-tight">MyTapCut</span>
        <nav className="flex items-center gap-3 text-sm font-semibold">
          {signedIn ? (
            <Link href="/dashboard/studio" className="btn">Open editor</Link>
          ) : (
            <>
              <Link href="/login" className="text-neutral-600 hover:text-neutral-900">Sign in</Link>
              <Link href="/signup" className="btn">Sign up free</Link>
            </>
          )}
        </nav>
      </header>

      <section className="mx-auto max-w-4xl px-5 pb-16 pt-10 text-center md:pt-20">
        <p className="mx-auto mb-5 inline-block rounded-full bg-pink-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-pink-600">Video editor with AI</p>
        <h1 className="text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">
          Cut scroll-stopping videos <span className="text-pink-600">in minutes.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-neutral-600">
          An editor with an AI helper, B-roll builder, auto captions, free music and a private Media Vault — all in your browser.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={start} className="btn px-6 py-3 text-base">{signedIn ? "Open the editor" : "Start editing free"}</Link>
          <InstallApp className="btn-secondary px-6 py-3 text-base" />
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-5 pb-20 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-2xl border border-neutral-200 p-6">
            <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-900 text-xl">{f.icon}</span>
            <h2 className="mt-4 text-lg font-bold">{f.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{f.text}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-4xl px-5 pb-24 text-center">
        <div className="rounded-3xl bg-neutral-900 px-6 py-12 text-white">
          <h2 className="text-3xl font-black tracking-tight">Your next video starts here.</h2>
          <p className="mt-2 text-neutral-300">Free account. No download.</p>
          <Link href={start} className="mt-6 inline-flex rounded-xl bg-white px-6 py-3 font-semibold text-neutral-900 hover:bg-neutral-200">
            {signedIn ? "Open the editor" : "Create your account"}
          </Link>
        </div>
      </section>

      <footer className="border-t border-neutral-200 py-6 text-center text-xs text-neutral-500">© {new Date().getFullYear()} MyTapCut</footer>
    </main>
  );
}
