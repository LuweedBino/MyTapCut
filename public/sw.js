// MyTapCut's helper for the installed app. It does two things only: shows a friendly page when there's no
// internet, and catches videos shared from the phone's gallery. Nothing else is kept or changed, so people
// always get the newest version and signed-in pages are never stored on the device.
const CACHE = "mytapcut-v1", SHARED = "mytapcut-shared";
const OFFLINE = "/offline.html";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([OFFLINE, "/icons/icon-192.png"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== SHARED).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.method === "POST" && url.pathname === "/share-video") { e.respondWith(keepShared(e.request)); return; }
  if (e.request.mode === "navigate" && e.request.method === "GET") e.respondWith(fetch(e.request).catch(() => caches.match(OFFLINE)));
  else if (url.pathname === "/icons/icon-192.png") e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
async function keepShared(req) {
  let n = 0;
  try {
    const files = (await req.formData()).getAll("media").filter((f) => f instanceof File && f.type.startsWith("video/")).slice(0, 20);
    await caches.delete(SHARED);
    const c = await caches.open(SHARED);
    for (const f of files) await c.put(`/shared/${n++}`, new Response(f, { headers: { "content-type": f.type, "x-name": encodeURIComponent(f.name || "Shared video") } }));
  } catch {}
  return Response.redirect(`/dashboard/studio?shared=${n}`, 303);
}
