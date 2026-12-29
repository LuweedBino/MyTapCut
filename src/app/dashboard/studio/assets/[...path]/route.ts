import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { Readable } from "node:stream";
import { requireCreator } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Serves the video editor files from vendor/tapshop-studio. They live outside public/
// so the editor HTML and assets are only reachable with a creator session.
const ROOT = resolve(process.cwd(), "vendor/tapshop-studio");

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".txt": "text/plain; charset=utf-8",
};

const FILES = new Set([
  "video.html",
  "video.js",
  "panel-layout.js",
  "timeline-strips.js",
  "text-catalog.js",
  "text-fonts.css",
  "vault-picker.js",
  "studio-catalog.js",
  "color-picker.js",
  "tapshop-theme.css",
  "tapshop-theme.js",
  "video-start.js",
  "video-camera.js",
  "video-gfx.js",
  "video-gfx-more.js",
  "video-stickers.js",
  "sticker-kit.js",
  "sticker-designs.js",
  "sticker-list.js",
  "sticker-shapes.js",
  "sticker-fonts.css",
  "video-reviews.js",
  "video-broll.js",
  "video-captions.js",
  "video-autosave.js",
  "video-export.js",
  "video-frame.js",
  "video-pro.js",
  "trans-cartoon.js",
  "trans-real.js",
  "trans-fx.js",
  "trans-art.js",
  "video-pro-ui.js",
  "video-editmenu.js",
  "video-undo.js",
  "video-cleansound.js",
  "video-smartfix.js",
  "video-sfx.js",
  "audio-search.js",
  "video-bpm.js",
  "video-fx.js",
  "video-voiceover.js",
  "video-voicefx.js",
  "video-agent.js",
  "video-toolbar.js",
  "video-topbar.js",
  "video-layout.js",
  "mediabunny.js",
  "demo.mp4",
  "selfie.tflite",
]);

// The stickers' fonts (sticker-fonts.css) are fetched only when a sticker needs one, so the browser keeps them.
const STICKER_FONT = /^stk-[a-z0-9-]+\.woff2$/;

function allowed(path: string[]) {
  if (path.length === 1) return FILES.has(path[0]);
  return (
    path.length === 2 &&
    path[0] === "fonts" &&
    (/^ts-font-(?:[0-9]|1[0-9]|2[0-5])\.woff$/.test(path[1]) ||
      path[1] === "nunito.woff2" ||
      STICKER_FONT.test(path[1]) ||
      path[1] === "DejaVu-LICENSE.txt" ||
      path[1] === "LatinModern-LICENSE.txt")
  );
}

// The editor keeps designs and preferences in localStorage under forma-* / tapshop-* keys,
// which every creator on a shared browser would otherwise see. This runs before the
// editor's own scripts and prefixes those keys with the signed-in creator's id. Keys saved
// before scoping existed are handed to the first creator who opens Studio, then removed.
function storageScope(creatorId: string) {
  const id = JSON.stringify(creatorId).replace(/</g, "\\u003c");
  return `<script>(()=>{try{const id=${id},ls=window.localStorage,P=Storage.prototype,get=P.getItem,set=P.setItem,del=P.removeItem,own=/^(forma|tapshop)-/,scoped=k=>"studio:"+id+":"+k;` +
    `for(const k of Object.keys(ls).filter(k=>own.test(k))){if(get.call(ls,scoped(k))===null)set.call(ls,scoped(k),get.call(ls,k));del.call(ls,k)}` +
    `P.getItem=function(k){return get.call(this,this===ls&&own.test(k)?scoped(k):k)};` +
    `P.setItem=function(k,v){return set.call(this,this===ls&&own.test(k)?scoped(k):k,v)};` +
    `P.removeItem=function(k){return del.call(this,this===ls&&own.test(k)?scoped(k):k)}}catch{}})()</script>`;
}

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const creator = await requireCreator();
  const { path } = await params;
  if (!allowed(path)) return new Response("Not found", { status: 404 });
  const file = resolve(ROOT, ...path);
  if (!file.startsWith(ROOT + sep)) return new Response("Not found", { status: 404 });
  try {
    // The sample video is streamed: Vercel refuses whole answers over 4.5 MB.
    if (extname(file) === ".mp4") {
      const { size } = await stat(file);
      return new Response(Readable.toWeb(createReadStream(file)) as ReadableStream, {
        headers: {
          "content-type": TYPES[".mp4"],
          "content-length": String(size),
          "cache-control": "private, max-age=86400",
          "x-content-type-options": "nosniff",
        },
      });
    }
    const bytes = await readFile(file);
    const body =
      extname(file) === ".html"
        ? bytes.toString("utf8").replace('<meta charset="utf-8">', (m) => m + storageScope(creator.id))
        : new Uint8Array(bytes);
    return new Response(body, {
      headers: {
        "content-type": TYPES[extname(file)] ?? "application/octet-stream",
        "cache-control": path[0] === "fonts" && STICKER_FONT.test(path[1]) ? "private, max-age=2592000" : "private, no-store",
        "x-content-type-options": "nosniff",
        "x-frame-options": "SAMEORIGIN",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Response("Not found", { status: 404 });
    throw error;
  }
}
