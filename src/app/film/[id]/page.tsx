import type { Metadata, Viewport } from "next";
import { liveShoot, parseShootScenes } from "@/lib/phoneShoot";
import { PhoneFilm } from "./PhoneFilm";
import { PhoneVoice } from "./PhoneVoice";

export const metadata: Metadata = { title: "Film on my phone · MyTapCut", robots: { index: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 5, userScalable: true, themeColor: "#0e0e11" };
export const dynamic = "force-dynamic";

export default async function FilmPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ s?: string; vo?: string }> }) {
  const { id } = await params;
  const shoot = await liveShoot(id);
  const scenes = shoot ? parseShootScenes(shoot.scenes) : [];
  if (!shoot || !scenes.length) {
    return (
      <main className="min-h-dvh bg-[#0e0e11] px-6 py-16 text-center text-white">
        <p className="text-5xl">⏰</p>
        <h1 className="mt-4 text-2xl font-bold">This link has expired</h1>
        <p className="mt-2 text-white/70">On your computer, open the Footage step in Build My Video and scan the QR code again.</p>
      </main>
    );
  }
  const query = await searchParams;
  if (query.vo) return <PhoneVoice id={id} scenes={scenes} />;
  const start = Math.max(0, Math.min(scenes.length - 1, Number(query.s) || 0));
  return <PhoneFilm id={id} scenes={scenes} start={start} />;
}
