import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { liveShoot, PHONE_SCRIPTS } from "@/lib/phoneShoot";

// The phone page uses the Video Editor's own in-page camera and voiceover teleprompter, so filming and
// recording look the same as inside Build My Video. Only these editor files are shared (PHONE_SCRIPTS),
// and only while the shoot's link is alive; the rest of the editor stays behind the sign-in.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string; name: string }> }) {
  const { id, name } = await params;
  const file = PHONE_SCRIPTS[name];
  if (!file || !(await liveShoot(id))) return new Response("Not found", { status: 404 });
  const js = await readFile(resolve(process.cwd(), "vendor/tapshop-studio", file), "utf8").catch(() => null);
  if (js === null) return new Response("Not found", { status: 404 });
  return new Response(js, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "private, max-age=600" } });
}
